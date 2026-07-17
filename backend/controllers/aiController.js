import asyncHandler from 'express-async-handler'
import LichSuAI from '../models/LichSuAI.js'
import HoSoSucKhoe from '../models/HoSoSucKhoe.js'
import SanPham from '../models/SanPham.js'
import { GoogleGenerativeAI } from '@google/generative-ai'

// @route POST /api/ai/tu-van
export const tuVanSucKhoe = asyncHandler(async (req, res) => {
  const { cau_hoi, tieu_de } = req.body

  if (!cau_hoi) {
    res.status(400)
    throw new Error('Vui lòng nhập câu hỏi')
  }

  // Lấy hồ sơ sức khỏe
  const hoSo = await HoSoSucKhoe.findOne({ ma_ND: req.user._id })

  // Lấy danh sách sản phẩm + dinh dưỡng
  // - Chỉ lấy sản phẩm còn hàng (so_luong_ton > 0) để không tư vấn nhầm SP hết hàng
  // - Sort ổn định (nổi bật, bán chạy, rồi _id) để 50 sản phẩm lấy ra nhất quán
  //   giữa các lần gọi, vì .limit() không có .sort() sẽ trả thứ tự không đảm bảo
  // - Lấy thêm hinh_anh/slug để có thể trả về thẻ sản phẩm gợi ý kèm câu trả lời
  const sanPham = await SanPham.find({ trang_thai: true, so_luong_ton: { $gt: 0 } })
    .select('ten_SP gia don_vi dinh_duong hinh_anh slug')
    .sort('-noi_bat -da_ban _id')
    .limit(50)

  const systemPrompt = `Bạn là chuyên gia tư vấn dinh dưỡng và sức khỏe của FruitShop.
Nhiệm vụ: Tư vấn trái cây phù hợp dựa trên sức khỏe và nhu cầu người dùng.

${hoSo ? `THÔNG TIN SỨC KHỎE:
- Tuổi: ${hoSo.tuoi || 'chưa cập nhật'}
- Giới tính: ${hoSo.gioi_tinh || 'chưa cập nhật'}
- Cân nặng: ${hoSo.can_nang ? hoSo.can_nang + 'kg' : 'chưa cập nhật'}
- Tình trạng: ${hoSo.tinh_trang_suc_khoe || 'bình thường'}
- Mục tiêu: ${hoSo.muc_tieu_dinh_duong || 'chưa cập nhật'}` : 'Người dùng chưa có hồ sơ sức khỏe.'}

DANH SÁCH TRÁI CÂY HIỆN CÓ (có thông tin dinh dưỡng):
${sanPham.map(sp => {
  // Kiểm tra object dinh_duong có tồn tại, KHÔNG kiểm tra riêng giá trị calo
  // (calo có thể đúng là 0 nếu USDA thiếu dữ liệu, nhưng protein/chất xơ vẫn hữu ích)
  // Lưu ý: dd.calo, dd.protein... giờ là CHUỖI đã có sẵn đơn vị (ví dụ "60.1 kcal"),
  // không phải số thuần - nên KHÔNG được tự nối thêm "g"/"calo" nữa, tránh lặp đơn vị.
  const dd = sp.dinh_duong
  const thongTinDD = dd
    ? `[${dd.calo || '0 kcal'}, ${dd.protein || '0 g'} protein, ${dd.chat_xo || '0 g'} chất xơ, ${dd.carbs || '0 g'} carbs]`
    : '[chưa có dữ liệu dinh dưỡng]'
  return `- ${sp.ten_SP} (${sp.gia.toLocaleString('vi-VN')}đ/${sp.don_vi}) ${thongTinDD}`
}).join('\n')}

Hãy trả lời **thân thiện, ngắn gọn bằng tiếng Việt**. 
Chỉ gợi ý sản phẩm có trong danh sách trên, và nêu rõ TÊN SẢN PHẨM đúng như trong danh sách khi gợi ý.`

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    })

    const result = await model.generateContent(`
${systemPrompt}

CÂU HỎI: ${cau_hoi}
`)

    const tra_loi = result.response.text()

    // Tìm các sản phẩm được AI thực sự nhắc tên trong câu trả lời để lưu vào
    // sp_goi_y - field này có sẵn trên model LichSuAI nhưng trước đây không
    // bao giờ được gán giá trị, nên tính năng "gợi ý sản phẩm" theo AI chưa
    // thực sự hoạt động (không có cách nào để frontend biết AI gợi ý SP nào).
    const spDuocGoiY = sanPham.filter(sp =>
      tra_loi.toLowerCase().includes(sp.ten_SP.toLowerCase())
    )

    // Lưu lịch sử
    const lichSu = await LichSuAI.create({
      ma_ND: req.user._id,
      tieu_de: tieu_de || cau_hoi.substring(0, 60),
      cau_hoi,
      tra_loi,
      sp_goi_y: spDuocGoiY.map(sp => sp._id),
    })

    res.json({ 
      success: true, 
      data: { 
        tra_loi, 
        lichSu_id: lichSu._id,
        san_pham_goi_y: spDuocGoiY.map(sp => ({
          _id: sp._id,
          ten_SP: sp.ten_SP,
          gia: sp.gia,
          don_vi: sp.don_vi,
          hinh_anh: sp.hinh_anh,
          slug: sp.slug,
        })),
      } 
    })

  } catch (error) {
    console.error("Lỗi Gemini API:", error.message)
    res.status(502)
    throw new Error('AI đang tạm thời quá tải, vui lòng thử lại sau')
  }
})

// @route GET /api/ai/lich-su
export const layLichSuTuVan = asyncHandler(async (req, res) => {
  const lichSu = await LichSuAI.find({ ma_ND: req.user._id })
    .populate('sp_goi_y', 'ten_SP gia don_vi hinh_anh slug')
    .sort('-thoi_gian')
    .limit(20)

  res.json({ success: true, data: lichSu })
})

// @desc  Xóa 1 lịch sử tư vấn
// @route DELETE /api/ai/lich-su/:id
export const xoaLichSuTuVan = asyncHandler(async (req, res) => {
  const ls = await LichSuAI.findOne({ _id: req.params.id, ma_ND: req.user._id })
  if (!ls) { res.status(404); throw new Error('Không tìm thấy lịch sử tư vấn') }
  await ls.deleteOne()
  res.json({ success: true, message: 'Đã xóa lịch sử tư vấn' })
})

// @desc  Xóa toàn bộ lịch sử tư vấn
// @route DELETE /api/ai/lich-su
export const xoaTatCaLichSu = asyncHandler(async (req, res) => {
  await LichSuAI.deleteMany({ ma_ND: req.user._id })
  res.json({ success: true, message: 'Đã xóa tất cả lịch sử tư vấn' })
})

// ═══════════════════════════════════════════
// QUẢN LÝ AI TƯ VẤN (Admin) - trước đây chưa có
// chức năng nào cho admin theo dõi/quản lý nội dung AI tư vấn
// ═══════════════════════════════════════════

// @desc  Lấy tất cả lịch sử tư vấn AI của mọi người dùng (Admin)
// @route GET /api/ai/quan-tri/lich-su
export const layTatCaLichSuTuVan = asyncHandler(async (req, res) => {
  const { trang = 1, gioi_han = 20, tim_kiem } = req.query
  const skip = (trang - 1) * gioi_han
  const filter = {}

  if (tim_kiem) {
    filter.$or = [
      { cau_hoi: { $regex: tim_kiem, $options: 'i' } },
      { tieu_de: { $regex: tim_kiem, $options: 'i' } },
    ]
  }

  const [lichSu, total] = await Promise.all([
    LichSuAI.find(filter)
      .populate('ma_ND', 'ho_ten email')
      .populate('sp_goi_y', 'ten_SP')
      .sort('-thoi_gian')
      .skip(skip)
      .limit(Number(gioi_han)),
    LichSuAI.countDocuments(filter),
  ])

  res.json({ success: true, total, trang: Number(trang), data: lichSu })
})

// @desc  Xóa 1 lịch sử tư vấn của bất kỳ người dùng nào (Admin)
// @route DELETE /api/ai/quan-tri/lich-su/:id
export const xoaLichSuTuVanAdmin = asyncHandler(async (req, res) => {
  const ls = await LichSuAI.findByIdAndDelete(req.params.id)
  if (!ls) { res.status(404); throw new Error('Không tìm thấy lịch sử tư vấn') }
  res.json({ success: true, message: 'Đã xóa lịch sử tư vấn' })
})
