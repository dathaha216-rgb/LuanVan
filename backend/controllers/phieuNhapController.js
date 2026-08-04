import asyncHandler from 'express-async-handler'
import PhieuNhap from '../models/PhieuNhap.js'
import SanPham from '../models/SanPham.js'


// @route GET /api/phieu-nhap
export const layTatCaPhieuNhap = asyncHandler(async (req, res) => {
  const { trang = 1, gioi_han = 15, tu_ngay, den_ngay } = req.query
  const skip = (trang - 1) * gioi_han
  const filter = {}

  if (tu_ngay || den_ngay) {
    filter.ngay_nhap = {}
    if (tu_ngay)  filter.ngay_nhap.$gte = new Date(tu_ngay)
    if (den_ngay) filter.ngay_nhap.$lte = new Date(den_ngay)
  }

  const [phieuNhap, total] = await Promise.all([
    PhieuNhap.find(filter)
      .populate('ma_NCC', 'ten_NCC sdt')
      .populate('ma_ND', 'ho_ten')
      .sort('-ngay_tao_phieu')
      .skip(skip)
      .limit(Number(gioi_han)),
    PhieuNhap.countDocuments(filter),
  ])

  res.json({ success: true, total, trang: Number(trang), data: phieuNhap })
})


// @route GET /api/phieu-nhap/:id
export const layChiTietPhieuNhap = asyncHandler(async (req, res) => {
  const phieu = await PhieuNhap.findById(req.params.id)
    .populate('ma_NCC', 'ten_NCC nguoi_dai_dien sdt email dia_chi')
    .populate('ma_ND', 'ho_ten email')
    .populate('chi_tiet.ma_SP', 'ten_SP don_vi hinh_anh')

  if (!phieu) { res.status(404); throw new Error('Không tìm thấy phiếu nhập') }
  res.json({ success: true, data: phieu })
})


// @route POST /api/phieu-nhap
export const taoPhieuNhap = asyncHandler(async (req, res) => {
  const { ma_NCC, chi_tiet, ghi_chu, ngay_nhap } = req.body

  if (!chi_tiet || chi_tiet.length === 0) {
    res.status(400); throw new Error('Phiếu nhập phải có ít nhất 1 sản phẩm')
  }


  const danhSachSP = await SanPham.find({
    _id: { $in: chi_tiet.map(item => item.ma_SP) },
  }).select('ten_SP so_luong_ton gia_von')

  const spTheoId = Object.fromEntries(
    danhSachSP.map(sp => [sp._id.toString(), sp])
  )

  const chiTietDaDinh = chi_tiet.map(item => {
    const sp = spTheoId[item.ma_SP]
    if (!sp) {
      res.status(400)
      throw new Error(`Sản phẩm với mã ${item.ma_SP} không tồn tại`)
    }


    const tonCu    = sp.so_luong_ton || 0
    const giaVonCu = sp.gia_von || 0

    let giaVonMoi
    if (giaVonCu === 0) {

      giaVonMoi = item.gia_nhap
    } else {

      const tongSauNhap = tonCu + item.so_luong_nhap
      giaVonMoi = tongSauNhap > 0
        ? Math.round((tonCu * giaVonCu + item.so_luong_nhap * item.gia_nhap) / tongSauNhap)
        : item.gia_nhap
    }

    return {
      ma_SP:         item.ma_SP,
      ten_SP:        sp.ten_SP,
      so_luong_nhap: item.so_luong_nhap,
      gia_nhap:      item.gia_nhap,
      thanh_tien:    item.so_luong_nhap * item.gia_nhap,
      gia_von_truoc: giaVonCu,
      gia_von_moi:   giaVonMoi,
    }
  })

  const tong_tien_nhap = chiTietDaDinh.reduce((acc, i) => acc + i.thanh_tien, 0)

  const phieu = await PhieuNhap.create({
    ma_NCC,
    ma_ND: req.user._id,
    chi_tiet: chiTietDaDinh,
    tong_tien_nhap,
    ghi_chu: ghi_chu || '',
    ngay_nhap: ngay_nhap || Date.now(),
  })


  await Promise.all(
    chiTietDaDinh.map(item =>
      SanPham.findByIdAndUpdate(item.ma_SP, {
        $inc: { so_luong_ton: item.so_luong_nhap },
        $set: { gia_von: item.gia_von_moi },
      })
    )
  )

  const phieuPopulated = await phieu.populate([
    { path: 'ma_NCC', select: 'ten_NCC' },
    { path: 'chi_tiet.ma_SP', select: 'ten_SP don_vi' },
  ])

  res.status(201).json({
    success: true,
    message: 'Tạo phiếu nhập thành công',
    data: phieuPopulated,
    gia_von_cap_nhat: chiTietDaDinh.map(i => ({
      ma_SP:         i.ma_SP,
      gia_von_truoc: i.gia_von_truoc,
      gia_von_moi:   i.gia_von_moi,
    })),
  })
})


// @route GET /api/phieu-nhap/ton-kho
export const layTonKho = asyncHandler(async (req, res) => {
  const { canh_bao } = req.query


  const filter = canh_bao === 'true'
    ? { so_luong_ton: { $lte: 10 }, trang_thai: true }
    : { trang_thai: true }

  const sanPham = await SanPham.find(filter)
    .select('ten_SP so_luong_ton don_vi hinh_anh ma_DM gia_von')
    .populate('ma_DM', 'ten_DM')
    .sort('so_luong_ton')

  res.json({ success: true, total: sanPham.length, data: sanPham })
})