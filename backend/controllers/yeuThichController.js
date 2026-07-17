import asyncHandler from 'express-async-handler'
import YeuThich from '../models/YeuThich.js'

// @desc  Lấy danh sách sản phẩm yêu thích của tôi
// @route GET /api/yeu-thich
export const layDanhSachYeuThich = asyncHandler(async (req, res) => {
  const yeuThich = await YeuThich.find({ ma_ND: req.user._id })
    .populate({
      path: 'ma_SP',
      select: 'ten_SP gia gia_goc hinh_anh don_vi diem_TB so_danh_gia trang_thai so_luong_ton slug',
      match: { trang_thai: true },
    })
    .sort('-ngay_them')

  // Lọc bỏ sản phẩm đã bị xóa (populate trả về null)
  const data = yeuThich.filter(item => item.ma_SP !== null)

  res.json({ success: true, total: data.length, data })
})

// @desc  Thêm / bỏ yêu thích (toggle)
// @route POST /api/yeu-thich/:ma_SP
export const toggleYeuThich = asyncHandler(async (req, res) => {
  const { ma_SP } = req.params

  const ton_tai = await YeuThich.findOne({ ma_ND: req.user._id, ma_SP })

  if (ton_tai) {
    await ton_tai.deleteOne()
    return res.json({ success: true, da_yeu_thich: false, message: 'Đã bỏ yêu thích' })
  }

  await YeuThich.create({ ma_ND: req.user._id, ma_SP })
  res.status(201).json({ success: true, da_yeu_thich: true, message: 'Đã thêm vào yêu thích' })
})

// @desc  Kiểm tra 1 sản phẩm có trong danh sách yêu thích không
// @route GET /api/yeu-thich/kiem-tra/:ma_SP
export const kiemTraYeuThich = asyncHandler(async (req, res) => {
  const ton_tai = await YeuThich.exists({ ma_ND: req.user._id, ma_SP: req.params.ma_SP })
  res.json({ success: true, da_yeu_thich: !!ton_tai })
})
