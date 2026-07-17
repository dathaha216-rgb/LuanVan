import asyncHandler from 'express-async-handler'
import DonHang from '../models/DonHang.js'
import SanPham from '../models/SanPham.js'
import GioHang from '../models/GioHang.js'
import KhuyenMai from '../models/KhuyenMai.js'
import { guiThongBao } from './thongBaoController.js'

// @route POST /api/don-hang
export const taoDonHang = asyncHandler(async (req, res) => {
  const { dia_chi_giao_hang, phuong_thuc_thanh_toan, ghi_chu, ma_KM } = req.body

  const gioHang = await GioHang.findOne({ ma_ND: req.user._id }).populate('san_pham.ma_SP')
  if (!gioHang || gioHang.san_pham.length === 0) {
    res.status(400); throw new Error('Giỏ hàng trống')
  }

  // === Trừ tồn kho an toàn (tránh race condition) ===
  const ketQuaTruKho = []
  for (const item of gioHang.san_pham) {
    const sp = await SanPham.findOneAndUpdate(
      { _id: item.ma_SP._id, so_luong_ton: { $gte: item.so_luong } },
      { $inc: { so_luong_ton: -item.so_luong, da_ban: item.so_luong } },
      { new: true }
    )

    if (!sp) {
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

  // === Tính giảm giá nếu có mã khuyến mãi ===
  let so_tien_duoc_giam = 0
  let khuyenMaiId = null

  if (ma_KM) {
    const km = await KhuyenMai.findById(ma_KM)
    const now = new Date()

    if (
      km &&
      km.trang_thai &&
      now >= km.ngay_bat_dau &&
      now <= km.ngay_ket_thuc &&
      km.da_su_dung < km.gioi_han_luot_dung &&
      gioHang.tong_tien_tam >= km.don_hang_toi_thieu
    ) {
      if (km.loai_giam === 'phan_tram') {
        so_tien_duoc_giam = (gioHang.tong_tien_tam * km.gia_tri_giam) / 100
        if (km.giam_toi_da > 0) so_tien_duoc_giam = Math.min(so_tien_duoc_giam, km.giam_toi_da)
      } else {
        so_tien_duoc_giam = km.gia_tri_giam
      }
      so_tien_duoc_giam = Math.round(so_tien_duoc_giam)
      khuyenMaiId = km._id

      // Tăng số lần đã dùng
      await KhuyenMai.findByIdAndUpdate(km._id, { $inc: { da_su_dung: 1 } })
    }
  }

  const phi_giao_hang = gioHang.tong_tien_tam >= 500000 ? 0 : 30000
  const tong_thanh_toan = gioHang.tong_tien_tam - so_tien_duoc_giam + phi_giao_hang

  let donHang
  try {
    donHang = await DonHang.create({
      ma_ND: req.user._id,
      ma_KM: khuyenMaiId,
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
      tong_tien_hang:     gioHang.tong_tien_tam,
      so_tien_duoc_giam,
      phi_giao_hang,
      tong_thanh_toan,
      phuong_thuc_thanh_toan: phuong_thuc_thanh_toan || 'tien_mat',
      ghi_chu: ghi_chu || '',
    })
  } catch (error) {
    // Hoàn lại tồn kho nếu tạo đơn lỗi
    await Promise.all(
      ketQuaTruKho.map(({ ma_SP, so_luong }) =>
        SanPham.findByIdAndUpdate(ma_SP, { $inc: { so_luong_ton: so_luong, da_ban: -so_luong } })
      )
    )
    // Hoàn lại lượt dùng KM nếu đã tăng
    if (khuyenMaiId) {
      await KhuyenMai.findByIdAndUpdate(khuyenMaiId, { $inc: { da_su_dung: -1 } })
    }
    throw error
  }

  // Xóa giỏ hàng sau khi đặt thành công
  await GioHang.findOneAndUpdate({ ma_ND: req.user._id }, { san_pham: [], tong_tien_tam: 0 })

  // Gửi thông báo TRƯỚC khi res.json
  await guiThongBao({
    ma_ND:    req.user._id,
    tieu_de:  'Đặt hàng thành công',
    noi_dung: `Đơn hàng #${donHang._id} đã được đặt. Chúng tôi sẽ xác nhận sớm!`,
    loai:     'don_hang',
    lien_ket: `/don-hang/${donHang._id}`,
  })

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

  // Hoàn lại tồn kho nếu chuyển sang hủy (tránh hoàn kho 2 lần)
  if (trangThaiMoi === 'da_huy' && donHangCu.trang_thai_DH !== 'da_huy') {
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

  // Gửi thông báo TRƯỚC khi res.json
  const tenTrangThai = {
    dang_chuan_bi: 'đang được chuẩn bị',
    dang_giao:     'đang được giao',
    da_giao:       'đã giao thành công',
    da_huy:        'đã bị hủy',
  }
  await guiThongBao({
    ma_ND:    donHang.ma_ND,
    tieu_de:  'Cập nhật đơn hàng',
    noi_dung: `Đơn hàng #${donHang._id} ${tenTrangThai[trangThaiMoi] || 'đã cập nhật trạng thái'}.`,
    loai:     'don_hang',
    lien_ket: `/don-hang/${donHang._id}`,
  })

  res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: donHang })
})

// @route PUT /api/don-hang/:id/huy  (User)
export const huyDonHang = asyncHandler(async (req, res) => {
  const donHang = await DonHang.findById(req.params.id)
  if (!donHang) { res.status(404); throw new Error('Không tìm thấy đơn hàng') }

  if (donHang.ma_ND.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Không có quyền hủy đơn hàng này')
  }

  if (donHang.trang_thai_DH !== 'cho_xac_nhan') {
    res.status(400); throw new Error('Chỉ có thể hủy đơn hàng ở trạng thái "Chờ xác nhận"')
  }

  // Hoàn lại tồn kho
  await Promise.all(
    donHang.chi_tiet.map(item =>
      SanPham.findByIdAndUpdate(item.ma_SP, {
        $inc: { so_luong_ton: item.so_luong, da_ban: -item.so_luong },
      })
    )
  )

  // Hoàn lại lượt dùng khuyến mãi nếu có
  if (donHang.ma_KM) {
    await KhuyenMai.findByIdAndUpdate(donHang.ma_KM, { $inc: { da_su_dung: -1 } })
  }

  donHang.trang_thai_DH = 'da_huy'
  await donHang.save()

  await guiThongBao({
    ma_ND:    req.user._id,
    tieu_de:  'Đơn hàng đã hủy',
    noi_dung: `Đơn hàng #${donHang._id} đã được hủy thành công.`,
    loai:     'don_hang',
    lien_ket: `/don-hang/${donHang._id}`,
  })

  res.json({ success: true, message: 'Đã hủy đơn hàng', data: donHang })
})