import asyncHandler from 'express-async-handler'
import KhuyenMai from '../models/KhuyenMai.js'

// @desc  Áp dụng mã giảm giá (User)
// @route POST /api/khuyen-mai/ap-dung
export const apDungMaGiam = asyncHandler(async (req, res) => {
  const { ma_giam_gia, tong_tien_hang } = req.body

  const km = await KhuyenMai.findOne({
    ma_giam_gia: ma_giam_gia?.toUpperCase(),
    trang_thai: true,
  })

  if (!km) { res.status(404); throw new Error('Mã giảm giá không tồn tại hoặc đã hết hạn') }

  const now = new Date()
  if (now < km.ngay_bat_dau || now > km.ngay_ket_thuc) {
    res.status(400); throw new Error('Mã giảm giá chưa có hiệu lực hoặc đã hết hạn')
  }

  if (km.da_su_dung >= km.gioi_han_luot_dung) {
    res.status(400); throw new Error('Mã giảm giá đã hết lượt sử dụng')
  }

  if (tong_tien_hang < km.don_hang_toi_thieu) {
    res.status(400)
    throw new Error(`Đơn hàng tối thiểu ${km.don_hang_toi_thieu.toLocaleString('vi-VN')}đ để dùng mã này`)
  }

  // Tính số tiền được giảm
  let so_tien_giam = 0
  if (km.loai_giam === 'phan_tram') {
    so_tien_giam = (tong_tien_hang * km.gia_tri_giam) / 100
    if (km.giam_toi_da > 0) so_tien_giam = Math.min(so_tien_giam, km.giam_toi_da)
  } else {
    so_tien_giam = km.gia_tri_giam
  }

  res.json({
    success: true,
    message: 'Mã giảm giá hợp lệ',
    data: {
      ma_KM:       km._id,
      ten_KM:      km.ten_KM,
      loai_giam:   km.loai_giam,
      gia_tri_giam: km.gia_tri_giam,
      so_tien_giam: Math.round(so_tien_giam),
    },
  })
})

// @desc  Lấy tất cả khuyến mãi (Admin)
// @route GET /api/khuyen-mai
export const layTatCaKM = asyncHandler(async (req, res) => {
  const { tat_ca } = req.query
  const filter = tat_ca === 'true' ? {} : { trang_thai: true }
  const kms = await KhuyenMai.find(filter).sort('-ngay_tao')
  res.json({ success: true, total: kms.length, data: kms })
})

// @desc  Thêm khuyến mãi (Admin)
// @route POST /api/khuyen-mai
export const themKM = asyncHandler(async (req, res) => {
  const km = await KhuyenMai.create(req.body)
  res.status(201).json({ success: true, message: 'Thêm khuyến mãi thành công', data: km })
})

// @desc  Cập nhật khuyến mãi (Admin)
// @route PUT /api/khuyen-mai/:id
export const capNhatKM = asyncHandler(async (req, res) => {
  const km = await KhuyenMai.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
  if (!km) { res.status(404); throw new Error('Không tìm thấy khuyến mãi') }
  res.json({ success: true, message: 'Cập nhật thành công', data: km })
})

// @desc  Xóa / tắt khuyến mãi (Admin)
// @route DELETE /api/khuyen-mai/:id
export const xoaKM = asyncHandler(async (req, res) => {
  const km = await KhuyenMai.findByIdAndUpdate(
    req.params.id,
    { trang_thai: false },
    { new: true }
  )
  if (!km) { res.status(404); throw new Error('Không tìm thấy khuyến mãi') }
  res.json({ success: true, message: 'Đã tắt khuyến mãi' })
})
