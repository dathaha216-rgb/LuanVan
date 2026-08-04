import asyncHandler from 'express-async-handler'
import GioHang from '../models/GioHang.js'
import SanPham from '../models/SanPham.js'

const tinhTongTien = (sanPham) =>
  sanPham.reduce((acc, item) => acc + item.thanh_tien, 0)


const FIELD_SP = 'ten_SP hinh_anh gia don_vi so_luong_ton slug'

// @route GET /api/gio-hang
export const layGioHang = asyncHandler(async (req, res) => {
  const gioHang = await GioHang.findOne({ ma_ND: req.user._id }).populate('san_pham.ma_SP', FIELD_SP)
  if (!gioHang) return res.json({ success: true, data: { san_pham: [], tong_tien_tam: 0 } })
  res.json({ success: true, data: gioHang })
})

// @route POST /api/gio-hang
export const themVaoGioHang = asyncHandler(async (req, res) => {
  const { ma_SP, so_luong = 1 } = req.body

  const sp = await SanPham.findById(ma_SP)
  if (!sp) { res.status(404); throw new Error('Sản phẩm không tồn tại') }

  let gioHang = await GioHang.findOne({ ma_ND: req.user._id })
  if (!gioHang) gioHang = await GioHang.create({ ma_ND: req.user._id, san_pham: [] })

  const viTriSP = gioHang.san_pham.findIndex(i => i.ma_SP.toString() === ma_SP)
  const soLuongDaCoTrongGio = viTriSP > -1 ? gioHang.san_pham[viTriSP].so_luong : 0
  // Phải cộng dồn với số lượng ĐÃ CÓ SẴN trong giỏ rồi mới so với tồn kho -
  // nếu chỉ so sánh riêng so_luong của lần thêm này thì người dùng có thể
  // bấm "thêm vào giỏ" nhiều lần (mỗi lần đều <= tồn kho) để vượt tồn kho.
  const tongSoLuongMoi = soLuongDaCoTrongGio + so_luong

  if (sp.so_luong_ton < tongSoLuongMoi) {
    res.status(400)
    throw new Error(
      soLuongDaCoTrongGio > 0
        ? `Giỏ hàng đã có ${soLuongDaCoTrongGio} sản phẩm này, kho chỉ còn ${sp.so_luong_ton}`
        : 'Số lượng trong kho không đủ'
    )
  }

  if (viTriSP > -1) {
    gioHang.san_pham[viTriSP].so_luong  = tongSoLuongMoi
    gioHang.san_pham[viTriSP].thanh_tien = tongSoLuongMoi * sp.gia
  } else {
    gioHang.san_pham.push({ ma_SP, so_luong, gia: sp.gia, thanh_tien: sp.gia * so_luong })
  }

  gioHang.tong_tien_tam = tinhTongTien(gioHang.san_pham)
  await gioHang.save()
  await gioHang.populate('san_pham.ma_SP', FIELD_SP)
  res.json({ success: true, message: 'Đã thêm vào giỏ hàng', data: gioHang })
})

// @route PUT /api/gio-hang/:productId
export const capNhatSoLuong = asyncHandler(async (req, res) => {
  const { so_luong } = req.body
  const gioHang = await GioHang.findOne({ ma_ND: req.user._id })
  if (!gioHang) { res.status(404); throw new Error('Giỏ hàng không tồn tại') }

  const item = gioHang.san_pham.find(i => i.ma_SP.toString() === req.params.productId)
  if (!item) { res.status(404); throw new Error('Sản phẩm không có trong giỏ hàng') }

  if (so_luong < 1) { res.status(400); throw new Error('Số lượng không hợp lệ') }

  // Trước đây API này KHÔNG kiểm tra tồn kho, chỉ dựa vào validate ở
  // frontend - ai gọi thẳng API (hoặc frontend có bug) đều có thể set số
  // lượng vượt tồn kho thực tế. Phải kiểm tra lại ở đây cho chắc chắn.
  const sp = await SanPham.findById(req.params.productId)
  if (!sp) { res.status(404); throw new Error('Sản phẩm không tồn tại') }
  if (so_luong > sp.so_luong_ton) {
    res.status(400)
    throw new Error(`Kho chỉ còn ${sp.so_luong_ton} sản phẩm`)
  }

  item.so_luong  = so_luong
  item.thanh_tien = item.gia * so_luong
  gioHang.tong_tien_tam = tinhTongTien(gioHang.san_pham)
  await gioHang.save()
  await gioHang.populate('san_pham.ma_SP', FIELD_SP)
  res.json({ success: true, message: 'Cập nhật giỏ hàng thành công', data: gioHang })
})

// @route DELETE /api/gio-hang/:productId
export const xoaKhoiGioHang = asyncHandler(async (req, res) => {
  const gioHang = await GioHang.findOne({ ma_ND: req.user._id })
  if (!gioHang) { res.status(404); throw new Error('Giỏ hàng không tồn tại') }

  gioHang.san_pham = gioHang.san_pham.filter(i => i.ma_SP.toString() !== req.params.productId)
  gioHang.tong_tien_tam = tinhTongTien(gioHang.san_pham)
  await gioHang.save()
  await gioHang.populate('san_pham.ma_SP', FIELD_SP)
  res.json({ success: true, message: 'Đã xóa sản phẩm khỏi giỏ hàng', data: gioHang })
})

// @route DELETE /api/gio-hang
export const xoaGioHang = asyncHandler(async (req, res) => {
  await GioHang.findOneAndUpdate({ ma_ND: req.user._id }, { san_pham: [], tong_tien_tam: 0 })
  res.json({ success: true, message: 'Đã xóa toàn bộ giỏ hàng' })
})