import asyncHandler from 'express-async-handler'
import DanhGia from '../models/DanhGia.js'
import DonHang from '../models/DonHang.js'
import SanPham from '../models/SanPham.js'

// @desc  Lấy đánh giá theo sản phẩm (public)
// @route GET /api/danh-gia/san-pham/:ma_SP
export const layDanhGiaTheoSP = asyncHandler(async (req, res) => {
  const danhGia = await DanhGia.find({
    ma_SP: req.params.ma_SP,
    an_hien: true,
  })
    .populate('ma_ND', 'ho_ten anh_dai_dien')
    .sort('-ngay_tao')

  res.json({ success: true, total: danhGia.length, data: danhGia })
})

// @desc  Thêm đánh giá (User - phải đã mua hàng)
// @route POST /api/danh-gia
export const themDanhGia = asyncHandler(async (req, res) => {
  const { ma_SP, diem, binh_luan } = req.body

  // Kiểm tra đã mua sản phẩm này chưa
  const daMua = await DonHang.findOne({
    ma_ND: req.user._id,
    trang_thai_DH: 'da_giao',
    'chi_tiet.ma_SP': ma_SP,
  })
  if (!daMua) {
    res.status(400)
    throw new Error('Bạn chỉ có thể đánh giá sản phẩm đã mua và đã giao thành công')
  }

  // Kiểm tra đã đánh giá chưa
  const daDanhGia = await DanhGia.findOne({ ma_ND: req.user._id, ma_SP })
  if (daDanhGia) {
    res.status(400)
    throw new Error('Bạn đã đánh giá sản phẩm này rồi')
  }

  const danhGia = await DanhGia.create({
    ma_ND: req.user._id,
    ma_SP,
    diem,
    binh_luan: binh_luan || '',
  })

  // Cập nhật điểm trung bình sản phẩm
  await _capNhatDiemTB(ma_SP)

  res.status(201).json({ success: true, message: 'Đánh giá thành công', data: danhGia })
})

// @desc  Xóa đánh giá của chính mình
// @route DELETE /api/danh-gia/:id
export const xoaDanhGiaCuaToi = asyncHandler(async (req, res) => {
  const danhGia = await DanhGia.findOne({ _id: req.params.id, ma_ND: req.user._id })
  if (!danhGia) { res.status(404); throw new Error('Không tìm thấy đánh giá') }

  const ma_SP = danhGia.ma_SP
  await danhGia.deleteOne()
  await _capNhatDiemTB(ma_SP)

  res.json({ success: true, message: 'Đã xóa đánh giá' })
})

// @desc  Lấy tất cả đánh giá (Admin)
// @route GET /api/danh-gia
export const layTatCaDanhGia = asyncHandler(async (req, res) => {
  const { trang = 1, gioi_han = 20 } = req.query
  const skip = (trang - 1) * gioi_han

  const [danhGia, total] = await Promise.all([
    DanhGia.find()
      .populate('ma_ND', 'ho_ten email')
      .populate('ma_SP', 'ten_SP')
      .sort('-ngay_tao')
      .skip(skip)
      .limit(Number(gioi_han)),
    DanhGia.countDocuments(),
  ])

  res.json({ success: true, total, trang: Number(trang), data: danhGia })
})

// @desc  Ẩn/hiện đánh giá (Admin)
// @route PUT /api/danh-gia/:id/an-hien
export const anHienDanhGia = asyncHandler(async (req, res) => {
  const danhGia = await DanhGia.findById(req.params.id)
  if (!danhGia) { res.status(404); throw new Error('Không tìm thấy đánh giá') }

  danhGia.an_hien = !danhGia.an_hien
  await danhGia.save()

  const ma_SP = danhGia.ma_SP
  await _capNhatDiemTB(ma_SP)

  res.json({
    success: true,
    message: `Đã ${danhGia.an_hien ? 'hiển thị' : 'ẩn'} đánh giá`,
    data: danhGia,
  })
})

// Helper: Tính lại điểm trung bình sau mỗi thao tác
async function _capNhatDiemTB(ma_SP) {
  const result = await DanhGia.aggregate([
    { $match: { ma_SP: ma_SP, an_hien: true } },
    { $group: { _id: '$ma_SP', diemTB: { $avg: '$diem' }, soLuong: { $sum: 1 } } },
  ])

  const diemTB  = result[0]?.diemTB   ?? 0
  const soLuong = result[0]?.soLuong  ?? 0

  await SanPham.findByIdAndUpdate(ma_SP, {
    diem_TB:     Math.round(diemTB * 10) / 10,
    so_danh_gia: soLuong,
  })
}
