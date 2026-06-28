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
  const sanPham = await SanPham.find({ trang_thai: true, so_luong_ton: { $gt: 0 } })
    .select('ten_SP gia don_vi dinh_duong')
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
Chỉ gợi ý sản phẩm có trong danh sách trên.`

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

    // Lưu lịch sử
    const lichSu = await LichSuAI.create({
      ma_ND: req.user._id,
      tieu_de: tieu_de || cau_hoi.substring(0, 60),
      cau_hoi,
      tra_loi,
    })

    res.json({ 
      success: true, 
      data: { 
        tra_loi, 
        lichSu_id: lichSu._id 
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
    .sort('-thoi_gian')
    .limit(20)

  res.json({ success: true, data: lichSu })
})