import asyncHandler from 'express-async-handler'
import { randomUUID } from 'crypto'
import mongoose from 'mongoose'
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

  const ma_phien = req.body.ma_phien || randomUUID()

  const luotTruoc = await LichSuAI.find({ ma_ND: req.user._id, ma_phien })
    .sort('thoi_gian')
    .limit(8)

  let nguCanhHoiThoai = ''
  if (luotTruoc.length > 0) {
    nguCanhHoiThoai = `\nLỊCH SỬ TRÒ CHUYỆN TRƯỚC ĐÓ:\n` +
      luotTruoc.map(l => `Khách hỏi: ${l.cau_hoi}\nBạn đã trả lời: ${l.tra_loi}`).join('\n\n') +
      '\n'
  }

  const hoSo = await HoSoSucKhoe.findOne({ ma_ND: req.user._id })

  const dsDiUng = (hoSo?.di_ung || [])
    .flatMap(item => item.split(','))
    .map(item => item.trim().toLowerCase())
    .filter(Boolean)

  const sanPhamGoc = await SanPham.find({ trang_thai: true, so_luong_ton: { $gt: 0 } })
    .select('ten_SP gia don_vi dinh_duong hinh_anh slug')
    .sort('-noi_bat -da_ban _id')
    .limit(50)

  const sanPham = sanPhamGoc.filter(sp =>
    !dsDiUng.some(diUng => sp.ten_SP.toLowerCase().includes(diUng))
  )

  const systemPrompt = `Bạn là chuyên gia tư vấn dinh dưỡng và sức khỏe của FruitShop.
Nhiệm vụ: Tư vấn trái cây phù hợp dựa trên sức khỏe và nhu cầu người dùng.

${hoSo ? `THÔNG TIN SỨC KHỎE:
- Tuổi: ${hoSo.tuoi || 'chưa cập nhật'}
- Giới tính: ${hoSo.gioi_tinh || 'chưa cập nhật'}
- Cân nặng: ${hoSo.can_nang ? hoSo.can_nang + 'kg' : 'chưa cập nhật'}
- Tình trạng: ${hoSo.tinh_trang_suc_khoe || 'bình thường'}
- Mục tiêu: ${hoSo.muc_tieu_dinh_duong || 'chưa cập nhật'}
- DỊ ỨNG: ${dsDiUng.length > 0 ? dsDiUng.join(', ') : 'không có'}` : 'Người dùng chưa có hồ sơ sức khỏe.'}

DANH SÁCH TRÁI CÂY HIỆN CÓ (ĐÃ LOẠI BỎ sản phẩm người dùng bị dị ứng):
${sanPham.map(sp => {
  const dd = sp.dinh_duong
  const thongTinDD = dd
    ? `[${dd.calo || '0 kcal'}, ${dd.protein || '0 g'} protein, ${dd.chat_xo || '0 g'} chất xơ, ${dd.carbs || '0 g'} carbs]`
    : '[chưa có dữ liệu dinh dưỡng]'
  return `- ${sp.ten_SP} (${sp.gia.toLocaleString('vi-VN')}đ/${sp.don_vi}) ${thongTinDD}`
}).join('\n')}
${nguCanhHoiThoai}
QUY TẮC TRẢ LỜI:
1. Trả lời thân thiện, ngắn gọn bằng tiếng Việt, KHÔNG dùng markdown (không dùng dấu **, #).
2. Chỉ gợi ý sản phẩm có trong danh sách trên, nêu rõ TÊN SẢN PHẨM đúng như trong danh sách.
${dsDiUng.length > 0 ? `3. TUYỆT ĐỐI KHÔNG gợi ý sản phẩm người dùng bị dị ứng (${dsDiUng.join(', ')}).\n` : ''}
ĐỊNH DẠNG PHẢN HỒI BẮT BUỘC - chỉ trả về JSON sau, KHÔNG thêm bất kỳ text nào ngoài JSON:
{
  "tra_loi": "Câu trả lời đầy đủ ở đây...",
  "sp_goi_y": ["Tên SP 1", "Tên SP 2"]
}

Trong đó:
- "tra_loi": toàn bộ câu trả lời text, dùng \\n cho xuống dòng
- "sp_goi_y": CHỈ bao gồm sản phẩm được GỢI Ý TÍCH CỰC (nên dùng/nên mua).
  KHÔNG đưa vào đây những sản phẩm được nhắc với nghĩa hạn chế/không phù hợp.
  Mảng rỗng [] nếu không có sản phẩm nào phù hợp để gợi ý.`

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    })

    const result = await model.generateContent(`${systemPrompt}\n\nCÂU HỎI: ${cau_hoi}`)
    const rawText = result.response.text()

    let tra_loi = rawText
    let tenSPGoiY = []

    try {
      
      const jsonStr = rawText
        .replace(/^```json\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim()

      const parsed = JSON.parse(jsonStr)
      tra_loi   = parsed.tra_loi  || rawText
      tenSPGoiY = Array.isArray(parsed.sp_goi_y) ? parsed.sp_goi_y : []
    } catch {
      console.warn('AI không trả JSON đúng định dạng, bỏ qua sp_goi_y')
      tra_loi   = rawText
      tenSPGoiY = []
    }


    const spDuocGoiY = tenSPGoiY
      .map(ten => {
        const tenLower = ten.toLowerCase().trim()
        let sp = sanPham.find(s => s.ten_SP.toLowerCase() === tenLower)
        if (!sp) sp = sanPham.find(s =>
          s.ten_SP.toLowerCase().includes(tenLower) ||
          tenLower.includes(s.ten_SP.toLowerCase())
        )
        return sp
      })
      .filter(Boolean)
      .filter((sp, idx, arr) => arr.findIndex(s => s._id.equals(sp._id)) === idx)

    const lichSu = await LichSuAI.create({
      ma_ND:    req.user._id,
      ma_phien,
      tieu_de:  tieu_de || cau_hoi.substring(0, 60),
      cau_hoi,
      tra_loi,
      sp_goi_y: spDuocGoiY.map(sp => sp._id),
    })

    res.json({
      success: true,
      data: {
        tra_loi,
        ma_phien,
        lichSu_id: lichSu._id,
        san_pham_goi_y: spDuocGoiY.map(sp => ({
          _id:      sp._id,
          ten_SP:   sp.ten_SP,
          gia:      sp.gia,
          don_vi:   sp.don_vi,
          hinh_anh: sp.hinh_anh,
          slug:     sp.slug,
        })),
      }
    })

  } catch (error) {
    console.error('Lỗi Gemini API:', error.message)
    res.status(502)
    throw new Error('AI đang tạm thời quá tải, vui lòng thử lại sau')
  }
})


// @route GET /api/ai/lich-su
export const layLichSuTuVan = asyncHandler(async (req, res) => {
  const danhSachPhien = await LichSuAI.aggregate([
    { $match: { ma_ND: new mongoose.Types.ObjectId(req.user._id) } },
    { $sort: { thoi_gian: 1 } },
    { $group: {
        _id:       '$ma_phien',
        tieu_de:   { $first: '$tieu_de' },
        so_luot:   { $sum: 1 },
        thoi_gian: { $last: '$thoi_gian' },
    }},
    { $sort: { thoi_gian: -1 } },
    { $limit: 30 },
  ])

  res.json({
    success: true,
    data: danhSachPhien.map(p => ({
      ma_phien: p._id,
      tieu_de:  p.tieu_de,
      so_luot:  p.so_luot,
      thoi_gian: p.thoi_gian,
    })),
  })
})

// @route GET /api/ai/lich-su/phien/:ma_phien
export const layChiTietPhien = asyncHandler(async (req, res) => {
  const cacLuot = await LichSuAI.find({ ma_ND: req.user._id, ma_phien: req.params.ma_phien })
    .populate('sp_goi_y', 'ten_SP gia don_vi hinh_anh slug')
    .sort('thoi_gian')

  if (cacLuot.length === 0) { res.status(404); throw new Error('Không tìm thấy cuộc trò chuyện') }
  res.json({ success: true, data: cacLuot })
})

// @route DELETE /api/ai/lich-su/phien/:ma_phien
export const xoaCuocTroChuyen = asyncHandler(async (req, res) => {
  const ketQua = await LichSuAI.deleteMany({ ma_ND: req.user._id, ma_phien: req.params.ma_phien })
  if (ketQua.deletedCount === 0) { res.status(404); throw new Error('Không tìm thấy cuộc trò chuyện') }
  res.json({ success: true, message: 'Đã xóa cuộc trò chuyện' })
})

// @route DELETE /api/ai/lich-su
export const xoaTatCaLichSu = asyncHandler(async (req, res) => {
  await LichSuAI.deleteMany({ ma_ND: req.user._id })
  res.json({ success: true, message: 'Đã xóa tất cả lịch sử tư vấn' })
})

// ═══════════════════════════════════════════
// QUẢN LÝ AI TƯ VẤN (Admin)
// ═══════════════════════════════════════════

// @route GET /api/ai/quan-tri/lich-su
export const layTatCaLichSuTuVan = asyncHandler(async (req, res) => {
  const { trang = 1, gioi_han = 10, tim_kiem, co_goi_y } = req.query
  const soTrang = Math.max(1, parseInt(trang))
  const soDong  = Math.max(1, parseInt(gioi_han))

  const filter = {}
  if (tim_kiem) {
    filter.$or = [
      { cau_hoi: { $regex: tim_kiem, $options: 'i' } },
      { tieu_de: { $regex: tim_kiem, $options: 'i' } },
    ]
  }

  const tatCaLuot = await LichSuAI.find(filter)
    .populate('ma_ND', 'ho_ten email')
    .populate('sp_goi_y', 'ten_SP')
    .sort('thoi_gian')

  const theoPhien = new Map()
  for (const luot of tatCaLuot) {
    const key = luot.ma_phien
    if (!theoPhien.has(key)) {
      theoPhien.set(key, {
        ma_phien:    key,
        ma_ND:       luot.ma_ND,
        tieu_de:     luot.tieu_de,
        cau_hoi_dau: luot.cau_hoi,
        so_luot:     0,
        thoi_gian:   luot.thoi_gian,
        sp_goi_y:    [],
      })
    }
    const phien = theoPhien.get(key)
    phien.so_luot += 1
    phien.thoi_gian = luot.thoi_gian
    for (const sp of luot.sp_goi_y) {
      if (!phien.sp_goi_y.some(s => String(s._id) === String(sp._id))) {
        phien.sp_goi_y.push(sp)
      }
    }
  }

  let cuocTroChuyen = Array.from(theoPhien.values())
  if (co_goi_y === 'true')  cuocTroChuyen = cuocTroChuyen.filter(p => p.sp_goi_y.length > 0)
  if (co_goi_y === 'false') cuocTroChuyen = cuocTroChuyen.filter(p => p.sp_goi_y.length === 0)

  const theoNguoiDung = new Map()
  for (const phien of cuocTroChuyen) {
    const key = String(phien.ma_ND?._id || phien.ma_ND)
    if (!theoNguoiDung.has(key)) {
      theoNguoiDung.set(key, { ma_ND: phien.ma_ND, cuoc_tro_chuyen: [] })
    }
    theoNguoiDung.get(key).cuoc_tro_chuyen.push(phien)
  }

  let danhSachNguoiDung = Array.from(theoNguoiDung.values()).map(nd => {
    const dsPhien = nd.cuoc_tro_chuyen.sort((a, b) => new Date(b.thoi_gian) - new Date(a.thoi_gian))
    const spGoiYGop = []
    for (const p of dsPhien) {
      for (const sp of p.sp_goi_y) {
        if (!spGoiYGop.some(s => String(s._id) === String(sp._id))) spGoiYGop.push(sp)
      }
    }
    return {
      ma_ND:              nd.ma_ND,
      so_cuoc_tro_chuyen: dsPhien.length,
      so_luot:            dsPhien.reduce((t, p) => t + p.so_luot, 0),
      thoi_gian:          dsPhien[0]?.thoi_gian,
      sp_goi_y:           spGoiYGop,
      cuoc_tro_chuyen:    dsPhien,
    }
  })

  const dauHomNay = new Date(); dauHomNay.setHours(0, 0, 0, 0)
  const toanBoLuot = await LichSuAI.find({}).select('ma_ND ma_phien thoi_gian sp_goi_y').lean()
  const toanBoPhienMap = new Map()
  for (const l of toanBoLuot) {
    if (!toanBoPhienMap.has(l.ma_phien)) {
      toanBoPhienMap.set(l.ma_phien, { ma_ND: l.ma_ND, thoi_gian: l.thoi_gian, coGoiY: false })
    }
    const p = toanBoPhienMap.get(l.ma_phien)
    if (new Date(l.thoi_gian) > new Date(p.thoi_gian)) p.thoi_gian = l.thoi_gian
    if (l.sp_goi_y?.length > 0) p.coGoiY = true
  }
  const toanBoPhien = Array.from(toanBoPhienMap.values())
  const thongKe = {
    tong:      toanBoPhien.length,
    coGoiY:    toanBoPhien.filter(p => p.coGoiY).length,
    nguoiDung: new Set(toanBoPhien.map(p => String(p.ma_ND))).size,
    homNay:    toanBoPhien.filter(p => new Date(p.thoi_gian) >= dauHomNay).length,
  }

  danhSachNguoiDung.sort((a, b) => new Date(b.thoi_gian) - new Date(a.thoi_gian))
  const total = danhSachNguoiDung.length
  const data  = danhSachNguoiDung.slice((soTrang - 1) * soDong, soTrang * soDong)

  res.json({
    success: true,
    total,
    trang:      soTrang,
    tong_trang: Math.max(1, Math.ceil(total / soDong)),
    thong_ke:   thongKe,
    data,
  })
})

// @route GET /api/ai/quan-tri/lich-su/phien/:ma_phien
export const layChiTietPhienAdmin = asyncHandler(async (req, res) => {
  const cacLuot = await LichSuAI.find({ ma_phien: req.params.ma_phien })
    .populate('ma_ND', 'ho_ten email')
    .populate('sp_goi_y', 'ten_SP gia don_vi hinh_anh slug')
    .sort('thoi_gian')

  if (cacLuot.length === 0) { res.status(404); throw new Error('Không tìm thấy cuộc trò chuyện') }
  res.json({ success: true, data: cacLuot })
})

// @route DELETE /api/ai/quan-tri/lich-su/phien/:ma_phien
export const xoaCuocTroChuyenAdmin = asyncHandler(async (req, res) => {
  const ketQua = await LichSuAI.deleteMany({ ma_phien: req.params.ma_phien })
  if (ketQua.deletedCount === 0) { res.status(404); throw new Error('Không tìm thấy cuộc trò chuyện') }
  res.json({ success: true, message: 'Đã xóa cuộc trò chuyện' })
})