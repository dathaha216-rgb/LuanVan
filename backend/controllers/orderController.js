import asyncHandler from 'express-async-handler'
import DonHang from '../models/DonHang.js'
import SanPham from '../models/SanPham.js'
import GioHang from '../models/GioHang.js'

// @route POST /api/don-hang
export const taoDonHang = asyncHandler(async (req, res) => {
  const { dia_chi_giao_hang, phuong_thuc_thanh_toan, ghi_chu, ma_KM } = req.body

  const gioHang = await GioHang.findOne({ ma_ND: req.user._id }).populate('san_pham.ma_SP')
  if (!gioHang || gioHang.san_pham.length === 0) {
    res.status(400); throw new Error('Giỏ hàng trống')
  }

  // === Trừ tồn kho an toàn trước khi tạo đơn ===
  // Dùng điều kiện so_luong_ton >= so_luong trong chính lệnh update để tránh
  // race condition khi nhiều người đặt hàng cùng lúc (không đọc rồi ghi riêng).
  // Nếu một sản phẩm không đủ hàng, dừng toàn bộ và không tạo đơn (all or nothing).
  const ketQuaTruKho = []
  for (const item of gioHang.san_pham) {
    const sp = await SanPham.findOneAndUpdate(
      { _id: item.ma_SP._id, so_luong_ton: { $gte: item.so_luong } },
      { $inc: { so_luong_ton: -item.so_luong, da_ban: item.so_luong } },
      { new: true }
    )

    if (!sp) {
      // Hoàn lại tồn kho cho các sản phẩm đã trừ trước đó trong vòng lặp này
      await Promise.all(
        ketQuaTruKho.map(({ ma_SP, so_luong }) =>
          SanPham.findByIdAndUpdate(ma_SP, { $inc: { so_luong_ton: so_luong, da_ban: -so_luong } })
        )
      )
      res.status(400)
      throw new Error(`Sản phẩm "${item.ma_SP.ten_SP}" không đủ hàng trong kho, vui lòng cập nhật giỏ hàng`)
    }

    ketQuaTruKho.push({ ma_SP: item.ma_SP._id, so_luong: item.so_luong })
  }

  const phi_giao_hang = gioHang.tong_tien_tam >= 500000 ? 0 : 30000

  let donHang
  try {
    donHang = await DonHang.create({
      ma_ND: req.user._id,
      ma_KM: ma_KM || null,
      chi_tiet: gioHang.san_pham.map(item => ({
        ma_SP:      item.ma_SP._id,
        ten_SP:     item.ma_SP.ten_SP,
        hinh_anh:   item.ma_SP.hinh_anh[0]?.url || '',
        don_vi:     item.ma_SP.don_vi,
        so_luong:   item.so_luong,
        gia:        item.gia,
        thanh_tien: item.thanh_tien,
      })),
      dia_chi_giao_hang,
      tong_tien_hang:  gioHang.tong_tien_tam,
      phi_giao_hang,
      tong_thanh_toan: gioHang.tong_tien_tam + phi_giao_hang,
      phuong_thuc_thanh_toan: phuong_thuc_thanh_toan || 'tien_mat',
      ghi_chu: ghi_chu || '',
    })
  } catch (error) {
    // Nếu tạo đơn lỗi (ví dụ validation), hoàn lại toàn bộ tồn kho đã trừ
    await Promise.all(
      ketQuaTruKho.map(({ ma_SP, so_luong }) =>
        SanPham.findByIdAndUpdate(ma_SP, { $inc: { so_luong_ton: so_luong, da_ban: -so_luong } })
      )
    )
    throw error
  }

  // Xóa giỏ hàng sau khi đặt
  await GioHang.findOneAndUpdate({ ma_ND: req.user._id }, { san_pham: [], tong_tien_tam: 0 })

  res.status(201).json({ success: true, message: 'Đặt hàng thành công', data: donHang })
})

// @route GET /api/don-hang/cua-toi
export const layDonHangCuaToi = asyncHandler(async (req, res) => {
  const donHang = await DonHang.find({ ma_ND: req.user._id }).sort('-ngay_tao')
  res.json({ success: true, data: donHang })
})

// @route GET /api/don-hang/:id
export const layChiTietDonHang = asyncHandler(async (req, res) => {
  const donHang = await DonHang.findById(req.params.id)
  if (!donHang) { res.status(404); throw new Error('Không tìm thấy đơn hàng') }
  if (donHang.ma_ND.toString() !== req.user._id.toString() && req.user.vai_tro === 'khach_hang') {
    res.status(403); throw new Error('Không có quyền xem đơn hàng này')
  }
  res.json({ success: true, data: donHang })
})

// @route GET /api/don-hang  (Admin)
export const layTatCaDonHang = asyncHandler(async (req, res) => {
  const donHang = await DonHang.find().populate('ma_ND', 'ho_ten email').sort('-ngay_tao')
  res.json({ success: true, total: donHang.length, data: donHang })
})

// @route PUT /api/don-hang/:id  (Admin)
export const capNhatTrangThaiDH = asyncHandler(async (req, res) => {
  const donHangCu = await DonHang.findById(req.params.id)
  if (!donHangCu) { res.status(404); throw new Error('Không tìm thấy đơn hàng') }

  const trangThaiMoi = req.body.trang_thai_DH

  // Hoàn lại tồn kho nếu đơn chuyển sang "đã hủy" và trước đó chưa bị hủy
  // (tránh hoàn kho 2 lần nếu admin lỡ gọi lại API với cùng trạng thái)
  const dangChuyenSangHuy = trangThaiMoi === 'da_huy' && donHangCu.trang_thai_DH !== 'da_huy'
  if (dangChuyenSangHuy) {
    await Promise.all(
      donHangCu.chi_tiet.map(item =>
        SanPham.findByIdAndUpdate(item.ma_SP, {
          $inc: { so_luong_ton: item.so_luong, da_ban: -item.so_luong },
        })
      )
    )
  }

  const donHang = await DonHang.findByIdAndUpdate(
    req.params.id,
    { trang_thai_DH: trangThaiMoi },
    { new: true }
  )
  res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: donHang })
})