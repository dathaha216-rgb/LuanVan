import asyncHandler from 'express-async-handler'
import GioHang from '../models/GioHang.js'
import SanPham from '../models/SanPham.js'

const tinhTongTien = (sanPham) =>
  sanPham.reduce((acc, item) => acc + item.thanh_tien, 0)

// @route GET /api/gio-hang
export const layGioHang = asyncHandler(async (req, res) => {
  const gioHang = await GioHang.findOne({ ma_ND: req.user._id }).populate('san_pham.ma_SP', 'ten_SP hinh_anh gia don_vi so_luong_ton')
  if (!gioHang) return res.json({ success: true, data: { san_pham: [], tong_tien_tam: 0 } })
  res.json({ success: true, data: gioHang })
})

// @route POST /api/gio-hang
export const themVaoGioHang = asyncHandler(async (req, res) => {
  const { ma_SP, so_luong = 1 } = req.body

  const sp = await SanPham.findById(ma_SP)
  if (!sp) { res.status(404); throw new Error('Sản phẩm không tồn tại') }
  if (sp.so_luong_ton < so_luong) { res.status(400); throw new Error('Số lượng trong kho không đủ') }

  let gioHang = await GioHang.findOne({ ma_ND: req.user._id })
  if (!gioHang) gioHang = await GioHang.create({ ma_ND: req.user._id, san_pham: [] })

  const viTriSP = gioHang.san_pham.findIndex(i => i.ma_SP.toString() === ma_SP)
  if (viTriSP > -1) {
    gioHang.san_pham[viTriSP].so_luong  += so_luong
    gioHang.san_pham[viTriSP].thanh_tien = gioHang.san_pham[viTriSP].so_luong * sp.gia
  } else {
    gioHang.san_pham.push({ ma_SP, so_luong, gia: sp.gia, thanh_tien: sp.gia * so_luong })
  }

  gioHang.tong_tien_tam = tinhTongTien(gioHang.san_pham)
  await gioHang.save()
  res.json({ success: true, message: 'Đã thêm vào giỏ hàng', data: gioHang })
})

// @route PUT /api/gio-hang/:productId
export const capNhatSoLuong = asyncHandler(async (req, res) => {
  const { so_luong } = req.body
  const gioHang = await GioHang.findOne({ ma_ND: req.user._id })
  if (!gioHang) { res.status(404); throw new Error('Giỏ hàng không tồn tại') }

  const item = gioHang.san_pham.find(i => i.ma_SP.toString() === req.params.productId)
  if (!item) { res.status(404); throw new Error('Sản phẩm không có trong giỏ hàng') }

  item.so_luong  = so_luong
  item.thanh_tien = item.gia * so_luong
  gioHang.tong_tien_tam = tinhTongTien(gioHang.san_pham)
  await gioHang.save()
  res.json({ success: true, message: 'Cập nhật giỏ hàng thành công', data: gioHang })
})

// @route DELETE /api/gio-hang/:productId
export const xoaKhoiGioHang = asyncHandler(async (req, res) => {
  const gioHang = await GioHang.findOne({ ma_ND: req.user._id })
  if (!gioHang) { res.status(404); throw new Error('Giỏ hàng không tồn tại') }

  gioHang.san_pham = gioHang.san_pham.filter(i => i.ma_SP.toString() !== req.params.productId)
  gioHang.tong_tien_tam = tinhTongTien(gioHang.san_pham)
  await gioHang.save()
  res.json({ success: true, message: 'Đã xóa sản phẩm khỏi giỏ hàng', data: gioHang })
})

// @route DELETE /api/gio-hang
export const xoaGioHang = asyncHandler(async (req, res) => {
  await GioHang.findOneAndUpdate({ ma_ND: req.user._id }, { san_pham: [], tong_tien_tam: 0 })
  res.json({ success: true, message: 'Đã xóa toàn bộ giỏ hàng' })
})
