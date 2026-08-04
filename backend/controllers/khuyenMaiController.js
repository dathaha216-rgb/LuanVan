import asyncHandler from 'express-async-handler'
import KhuyenMai from '../models/KhuyenMai.js'
import NguoiDung from '../models/NguoiDung.js'
import { guiThongBaoHangLoat } from './thongBaoController.js'


// @route POST /api/khuyen-mai/ap-dung
export const apDungMaGiam = asyncHandler(async (req, res) => {
  const { ma_giam_gia, tong_tien_hang, phi_giao_hang = 0 } = req.body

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


  let so_tien_giam_don_hang = 0
  let so_tien_giam_van_chuyen = 0

  if (km.loai_giam === 'freeship') {
    if (phi_giao_hang <= 0) {
      res.status(400)
      throw new Error('Đơn hàng của bạn đã được miễn phí vận chuyển, không cần dùng mã này')
    }

    so_tien_giam_van_chuyen = km.giam_toi_da > 0
      ? Math.min(phi_giao_hang, km.giam_toi_da)
      : phi_giao_hang
  } else if (km.loai_giam === 'phan_tram') {
    so_tien_giam_don_hang = (tong_tien_hang * km.gia_tri_giam) / 100
    if (km.giam_toi_da > 0) so_tien_giam_don_hang = Math.min(so_tien_giam_don_hang, km.giam_toi_da)
  } else {
    so_tien_giam_don_hang = km.gia_tri_giam
  }

  so_tien_giam_don_hang = Math.round(so_tien_giam_don_hang)
  so_tien_giam_van_chuyen = Math.round(so_tien_giam_van_chuyen)

  res.json({
    success: true,
    message: km.loai_giam === 'freeship' ? 'Áp dụng miễn phí vận chuyển thành công' : 'Mã giảm giá hợp lệ',
    data: {
      ma_KM:        km._id,
      ten_KM:       km.ten_KM,
      loai_giam:    km.loai_giam,
      gia_tri_giam: km.gia_tri_giam,
      so_tien_giam_don_hang,
      so_tien_giam_van_chuyen,
    },
  })
})

// @route GET /api/khuyen-mai/dang-hoat-dong
export const layKhuyenMaiDangHoatDong = asyncHandler(async (req, res) => {
  const now = new Date()
  const kms = await KhuyenMai.find({
    trang_thai: true,
    ngay_bat_dau: { $lte: now },
    ngay_ket_thuc: { $gte: now },
    $expr: { $lt: ['$da_su_dung', '$gioi_han_luot_dung'] },
  })
    .select('ten_KM mo_ta ma_giam_gia loai_giam gia_tri_giam don_hang_toi_thieu giam_toi_da gioi_han_luot_dung da_su_dung ngay_ket_thuc')
    .sort('ngay_ket_thuc')

  res.json({ success: true, total: kms.length, data: kms })
})


// @route GET /api/khuyen-mai
export const layTatCaKM = asyncHandler(async (req, res) => {
  const { tat_ca } = req.query
  const filter = tat_ca === 'true' ? {} : { trang_thai: true }
  const kms = await KhuyenMai.find(filter).sort('-ngay_tao')
  res.json({ success: true, total: kms.length, data: kms })
})


// @route POST /api/khuyen-mai
export const themKM = asyncHandler(async (req, res) => {
  const km = await KhuyenMai.create(req.body)

  if (km.trang_thai) {
    const khachHang = await NguoiDung.find({ vai_tro: 'khach_hang', trang_thai: true }).select('_id')

    const moTaUuDai =
      km.loai_giam === 'freeship'
        ? 'Miễn phí vận chuyển'
        : km.loai_giam === 'phan_tram'
          ? `Giảm ${km.gia_tri_giam}%`
          : `Giảm ${km.gia_tri_giam.toLocaleString('vi-VN')}đ`

    await guiThongBaoHangLoat({
      maNDList: khachHang.map((nd) => nd._id),
      tieu_de: `Khuyến mãi mới: ${km.ten_KM}`,
      noi_dung: `${moTaUuDai} với mã "${km.ma_giam_gia}", áp dụng đến hết ${new Date(km.ngay_ket_thuc).toLocaleDateString('vi-VN')}.`,
      loai: 'khuyen_mai',
      lien_ket: '/khuyen-mai',
    })
  }

  res.status(201).json({ success: true, message: 'Thêm khuyến mãi thành công', data: km })
})


// @route PUT /api/khuyen-mai/:id
export const capNhatKM = asyncHandler(async (req, res) => {
  const km = await KhuyenMai.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
  if (!km) { res.status(404); throw new Error('Không tìm thấy khuyến mãi') }
  res.json({ success: true, message: 'Cập nhật thành công', data: km })
})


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
