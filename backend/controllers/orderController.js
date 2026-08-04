import asyncHandler from 'express-async-handler'
import DonHang from '../models/DonHang.js'
import SanPham from '../models/SanPham.js'
import GioHang from '../models/GioHang.js'
import KhuyenMai from '../models/KhuyenMai.js'
import { guiThongBao } from './thongBaoController.js'


const maDonRutGon = (id) => String(id).slice(-6).toUpperCase()

// @route POST /api/don-hang
export const taoDonHang = asyncHandler(async (req, res) => {
  const { dia_chi_giao_hang, phuong_thuc_thanh_toan, ghi_chu, ma_KM, ma_SP_da_chon } = req.body

  const gioHang = await GioHang.findOne({ ma_ND: req.user._id }).populate('san_pham.ma_SP')
  if (!gioHang || gioHang.san_pham.length === 0) {
    res.status(400); throw new Error('Giỏ hàng trống')
  }

  let dsDatHang = gioHang.san_pham
  if (Array.isArray(ma_SP_da_chon) && ma_SP_da_chon.length > 0) {
    const idSet = new Set(ma_SP_da_chon.map(String))
    dsDatHang = gioHang.san_pham.filter(item => idSet.has(item.ma_SP._id.toString()))
    if (dsDatHang.length === 0) {
      res.status(400); throw new Error('Không tìm thấy sản phẩm đã chọn trong giỏ hàng')
    }
  }

  const tong_tien_hang_dat = dsDatHang.reduce((acc, item) => acc + item.thanh_tien, 0)

  const ketQuaTruKho = []
  for (const item of dsDatHang) {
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

  let phi_giao_hang = tong_tien_hang_dat >= 500000 ? 0 : 30000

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
      tong_tien_hang_dat >= km.don_hang_toi_thieu
    ) {
      if (km.loai_giam === 'freeship') {
        const soTienMienShip = km.giam_toi_da > 0
          ? Math.min(phi_giao_hang, km.giam_toi_da)
          : phi_giao_hang
        phi_giao_hang = Math.max(0, phi_giao_hang - soTienMienShip)
      } else if (km.loai_giam === 'phan_tram') {
        so_tien_duoc_giam = (tong_tien_hang_dat * km.gia_tri_giam) / 100
        if (km.giam_toi_da > 0) so_tien_duoc_giam = Math.min(so_tien_duoc_giam, km.giam_toi_da)
      } else {
        so_tien_duoc_giam = km.gia_tri_giam
      }
      so_tien_duoc_giam = Math.round(so_tien_duoc_giam)
      khuyenMaiId = km._id

      await KhuyenMai.findByIdAndUpdate(km._id, { $inc: { da_su_dung: 1 } })
    }
  }

  const tong_thanh_toan = tong_tien_hang_dat - so_tien_duoc_giam + phi_giao_hang

  let donHang
  try {
    donHang = await DonHang.create({
      ma_ND: req.user._id,
      ma_KM: khuyenMaiId,
      chi_tiet: dsDatHang.map(item => ({
        ma_SP:      item.ma_SP._id,
        ten_SP:     item.ma_SP.ten_SP,
        hinh_anh:   item.ma_SP.hinh_anh[0]?.url || '',
        don_vi:     item.ma_SP.don_vi,
        so_luong:   item.so_luong,
        gia:        item.gia,
        thanh_tien: item.thanh_tien,
      })),
      dia_chi_giao_hang,
      tong_tien_hang:     tong_tien_hang_dat,
      so_tien_duoc_giam,
      phi_giao_hang,
      tong_thanh_toan,
      phuong_thuc_thanh_toan: phuong_thuc_thanh_toan || 'tien_mat',
      ghi_chu: ghi_chu || '',
    })
  } catch (error) {

    await Promise.all(
      ketQuaTruKho.map(({ ma_SP, so_luong }) =>
        SanPham.findByIdAndUpdate(ma_SP, { $inc: { so_luong_ton: so_luong, da_ban: -so_luong } })
      )
    )

    if (khuyenMaiId) {
      await KhuyenMai.findByIdAndUpdate(khuyenMaiId, { $inc: { da_su_dung: -1 } })
    }
    throw error
  }


  const idDaDat = new Set(dsDatHang.map(item => item.ma_SP._id.toString()))
  const conLaiTrongGio = gioHang.san_pham.filter(item => !idDaDat.has(item.ma_SP._id.toString()))
  await GioHang.findOneAndUpdate(
    { ma_ND: req.user._id },
    {
      san_pham: conLaiTrongGio,
      tong_tien_tam: conLaiTrongGio.reduce((acc, item) => acc + item.thanh_tien, 0),
    }
  )


  await guiThongBao({
    ma_ND:    req.user._id,
    tieu_de:  'Đặt hàng thành công',
    noi_dung: `Đơn hàng #${maDonRutGon(donHang._id)} đã được đặt. Chúng tôi sẽ xác nhận sớm!`,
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


// @route GET /api/don-hang 
export const layTatCaDonHang = asyncHandler(async (req, res) => {
  const { trang = 1, gioi_han = 5, trang_thai, tim_kiem, ngay_loc } = req.query
  const filter = {}

  if (trang_thai && trang_thai !== 'tat_ca') {
    filter.trang_thai_DH = trang_thai
  }

  if (ngay_loc) {
    const batDau = new Date(ngay_loc)
    batDau.setHours(0, 0, 0, 0)
    const ketThuc = new Date(ngay_loc)
    ketThuc.setHours(23, 59, 59, 999)
    filter.ngay_tao = { $gte: batDau, $lte: ketThuc }
  }

  if (tim_kiem) {
    const tuKhoaSach = tim_kiem.replace(/^#/, '').trim()
    const regex = new RegExp(tuKhoaSach, 'i')

    const ungVien = await DonHang.find(filter).select('_id dia_chi_giao_hang.ho_ten').lean()
    const idsKhop = ungVien
      .filter(dh =>
        regex.test(dh.dia_chi_giao_hang?.ho_ten || '') ||
        regex.test(dh._id.toString().slice(-6))
      )
      .map(dh => dh._id)

    filter._id = { $in: idsKhop }
  }

  const skip = (Number(trang) - 1) * Number(gioi_han)

  const homNayBatDau = new Date(); homNayBatDau.setHours(0, 0, 0, 0)
  const homNayKetThuc = new Date(); homNayKetThuc.setHours(23, 59, 59, 999)

  const [donHang, total, dangChoXuLy, doanhThuHomNay, soDaHuy, tongTatCa] = await Promise.all([
    DonHang.find(filter)
      .populate('ma_ND', 'ho_ten email')
      .sort('-ngay_tao')
      .skip(skip)
      .limit(Number(gioi_han)),
    DonHang.countDocuments(filter),
    DonHang.countDocuments({ trang_thai_DH: { $in: ['cho_xac_nhan', 'dang_chuan_bi'] } }),
    DonHang.aggregate([
      {
        $match: {
          trang_thai_DH: { $nin: ['da_huy', 'giao_that_bai'] },
          ngay_tao: { $gte: homNayBatDau, $lte: homNayKetThuc },
          $nor: [{ phuong_thuc_thanh_toan: 'vnpay', trang_thai_thanh_toan: 'chua_thanh_toan' }],
        }
      },
      { $group: { _id: null, tong: { $sum: '$tong_thanh_toan' } } }
    ]),
  
    DonHang.countDocuments({ trang_thai_DH: { $in: ['da_huy', 'giao_that_bai'] } }),
    DonHang.countDocuments({}),
  ])

  const tyLeHuy = tongTatCa > 0 ? Math.round((soDaHuy / tongTatCa) * 1000) / 10 : 0

  res.json({
    success: true,
    total,
    trang: Number(trang),
    tong_trang: Math.ceil(total / Number(gioi_han)),
    thong_ke: {
      tong: tongTatCa,
      dangChoXuLy,
      doanhThuHomNay: doanhThuHomNay[0]?.tong || 0,
      tyLeHuy,
    },
    data: donHang,
  })
})

// @route PUT /api/don-hang/:id 
export const capNhatTrangThaiDH = asyncHandler(async (req, res) => {
  const donHangCu = await DonHang.findById(req.params.id)
  if (!donHangCu) { res.status(404); throw new Error('Không tìm thấy đơn hàng') }

  const trangThaiMoi = req.body.trang_thai_DH

  const TRANG_THAI_HOAN_KHO = ['da_huy', 'giao_that_bai']
  const dangHoanKho = TRANG_THAI_HOAN_KHO.includes(trangThaiMoi) && !TRANG_THAI_HOAN_KHO.includes(donHangCu.trang_thai_DH)

  if (dangHoanKho) {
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
    {
      trang_thai_DH: trangThaiMoi,
      ...(trangThaiMoi === 'da_giao'
        && donHangCu.phuong_thuc_thanh_toan === 'tien_mat'
        && donHangCu.trang_thai_thanh_toan !== 'da_thanh_toan'
        ? { trang_thai_thanh_toan: 'da_thanh_toan' }
        : {}),
    },
    { new: true }
  )

  const tenTrangThai = {
    dang_chuan_bi: 'đang được chuẩn bị',
    dang_giao:     'đang được giao',
    da_giao:       'đã giao thành công',
    da_huy:        'đã bị hủy',
  }
  await guiThongBao({
    ma_ND:    donHang.ma_ND,
    tieu_de:  'Cập nhật đơn hàng',
    noi_dung: `Đơn hàng #${maDonRutGon(donHang._id)} ${tenTrangThai[trangThaiMoi] || 'đã cập nhật trạng thái'}.`,
    loai:     'don_hang',
    lien_ket: `/don-hang/${donHang._id}`,
  })

  res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: donHang })
})


// @route   PUT /api/don-hang/:id/thanh-toan 
export const danhDauDaThanhToan = asyncHandler(async (req, res) => {
  const donHang = await DonHang.findById(req.params.id)
  if (!donHang) { res.status(404); throw new Error('Không tìm thấy đơn hàng') }

  if (donHang.phuong_thuc_thanh_toan !== 'tien_mat') {
    res.status(400)
    throw new Error('Chỉ áp dụng thao tác này cho đơn thanh toán tiền mặt (COD). Đơn VNPay/Momo được cập nhật tự động qua cổng thanh toán.')
  }
  if (donHang.trang_thai_thanh_toan === 'da_thanh_toan') {
    res.status(400); throw new Error('Đơn hàng này đã được đánh dấu thanh toán trước đó')
  }

  donHang.trang_thai_thanh_toan = 'da_thanh_toan'
  await donHang.save()

  res.json({ success: true, message: 'Đã đánh dấu đơn hàng là đã thanh toán', data: donHang })
})

// @route PUT /api/don-hang/:id/huy 
export const huyDonHang = asyncHandler(async (req, res) => {
  const donHang = await DonHang.findById(req.params.id)
  if (!donHang) { res.status(404); throw new Error('Không tìm thấy đơn hàng') }

  if (donHang.ma_ND.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Không có quyền hủy đơn hàng này')
  }

  if (donHang.trang_thai_DH !== 'cho_xac_nhan') {
    res.status(400); throw new Error('Chỉ có thể hủy đơn hàng ở trạng thái "Chờ xác nhận"')
  }

  await Promise.all(
    donHang.chi_tiet.map(item =>
      SanPham.findByIdAndUpdate(item.ma_SP, {
        $inc: { so_luong_ton: item.so_luong, da_ban: -item.so_luong },
      })
    )
  )

  if (donHang.ma_KM) {
    await KhuyenMai.findByIdAndUpdate(donHang.ma_KM, { $inc: { da_su_dung: -1 } })
  }

  donHang.trang_thai_DH = 'da_huy'
  await donHang.save()

  await guiThongBao({
    ma_ND:    req.user._id,
    tieu_de:  'Đơn hàng đã hủy',
    noi_dung: `Đơn hàng #${maDonRutGon(donHang._id)} đã được hủy thành công.`,
    loai:     'don_hang',
    lien_ket: `/don-hang/${donHang._id}`,
  })

  res.json({ success: true, message: 'Đã hủy đơn hàng', data: donHang })
})