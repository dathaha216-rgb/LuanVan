import asyncHandler from 'express-async-handler'
import DanhGia from '../models/DanhGia.js'
import DonHang from '../models/DonHang.js'
import SanPham from '../models/SanPham.js'
import { duongDanAnh } from '../config/upload.js'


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


// @route GET /api/danh-gia/don-hang/:ma_DH
// Lấy các đánh giá CỦA CHÍNH USER cho 1 đơn hàng - để trang chi tiết đơn hàng
// biết sản phẩm nào đã đánh giá rồi (hiện lại đánh giá cũ) và sản phẩm nào
// chưa (hiện nút "Đánh giá").
export const layDanhGiaTheoDonHang = asyncHandler(async (req, res) => {
  const danhGia = await DanhGia.find({
    ma_ND: req.user._id,
    ma_DH: req.params.ma_DH,
  })

  res.json({ success: true, data: danhGia })
})


// @route POST /api/danh-gia
export const themDanhGia = asyncHandler(async (req, res) => {
  const { ma_SP, ma_DH, diem, diem_dich_vu, diem_giao_hang, binh_luan } = req.body

  if (!ma_DH) {
    res.status(400)
    throw new Error('Thiếu thông tin đơn hàng cần đánh giá')
  }

  const donHang = await DonHang.findOne({
    _id: ma_DH,
    ma_ND: req.user._id,
    trang_thai_DH: 'da_giao',
    'chi_tiet.ma_SP': ma_SP,
  })
  if (!donHang) {
    res.status(400)
    throw new Error('Bạn chỉ có thể đánh giá sản phẩm đã mua và đã giao thành công')
  }

  const daDanhGia = await DanhGia.findOne({ ma_ND: req.user._id, ma_SP, ma_DH })
  if (daDanhGia) {
    res.status(400)
    throw new Error('Bạn đã đánh giá sản phẩm này trong đơn hàng này rồi')
  }

  const hinhAnh = (req.files || []).map(f => ({ url: duongDanAnh(req, f.filename) }))

  const danhGia = await DanhGia.create({
    ma_ND: req.user._id,
    ma_SP,
    ma_DH,
    diem,
    diem_dich_vu:   diem_dich_vu   ? Number(diem_dich_vu)   : diem,
    diem_giao_hang: diem_giao_hang ? Number(diem_giao_hang) : diem,
    binh_luan: binh_luan || '',
    hinh_anh: hinhAnh,
  })

  await _capNhatDiemTB(ma_SP)

  res.status(201).json({ success: true, message: 'Đánh giá thành công', data: danhGia })
})


// @route DELETE /api/danh-gia/:id
export const xoaDanhGiaCuaToi = asyncHandler(async (req, res) => {
  const danhGia = await DanhGia.findOne({ _id: req.params.id, ma_ND: req.user._id })
  if (!danhGia) { res.status(404); throw new Error('Không tìm thấy đánh giá') }

  const ma_SP = danhGia.ma_SP
  await danhGia.deleteOne()
  await _capNhatDiemTB(ma_SP)

  res.json({ success: true, message: 'Đã xóa đánh giá' })
})


// @route GET /api/danh-gia
export const layTatCaDanhGia = asyncHandler(async (req, res) => {
  const { trang = 1, gioi_han = 20, tim_kiem, an_hien, diem } = req.query
  const trangSo = Math.max(1, parseInt(trang) || 1)
  const soLuong = parseInt(gioi_han) || 20
  const skip = (trangSo - 1) * soLuong
  const filter = {}

  if (tim_kiem) filter.binh_luan = { $regex: tim_kiem, $options: 'i' }
  if (an_hien === 'true')  filter.an_hien = true
  if (an_hien === 'false') filter.an_hien = false
  if (diem) filter.diem = Number(diem)

  // Thống kê luôn tính trên TOÀN BỘ dữ liệu (không bị ảnh hưởng bởi filter/phân trang hiện tại)
  const [danhGia, total, tong, hienThi, daAn, diemTBAgg] = await Promise.all([
    DanhGia.find(filter)
      .populate('ma_ND', 'ho_ten email anh_dai_dien')
      .populate('ma_SP', 'ten_SP hinh_anh')
      .sort('-ngay_tao')
      .skip(skip)
      .limit(soLuong),
    DanhGia.countDocuments(filter),
    DanhGia.countDocuments({}),
    DanhGia.countDocuments({ an_hien: true }),
    DanhGia.countDocuments({ an_hien: false }),
    DanhGia.aggregate([
      { $match: { an_hien: true } },
      { $group: {
          _id: null,
          diemTB: { $avg: '$diem' },
          diemDichVuTB: { $avg: '$diem_dich_vu' },
          diemGiaoHangTB: { $avg: '$diem_giao_hang' },
      } },
    ]),
  ])

  const lam1So = (n) => Math.round((n || 0) * 10) / 10

  res.json({
    success: true,
    total,
    trang: trangSo,
    tong_trang: Math.max(1, Math.ceil(total / soLuong)),
    thong_ke: {
      tong,
      hienThi,
      daAn,
      diemTB: lam1So(diemTBAgg[0]?.diemTB),
      diemDichVuTB: lam1So(diemTBAgg[0]?.diemDichVuTB),
      diemGiaoHangTB: lam1So(diemTBAgg[0]?.diemGiaoHangTB),
    },
    data: danhGia,
  })
})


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


// @route DELETE /api/danh-gia/quan-tri/:id
export const xoaDanhGiaAdmin = asyncHandler(async (req, res) => {
  const danhGia = await DanhGia.findById(req.params.id)
  if (!danhGia) { res.status(404); throw new Error('Không tìm thấy đánh giá') }

  const ma_SP = danhGia.ma_SP
  await danhGia.deleteOne()
  await _capNhatDiemTB(ma_SP)

  res.json({ success: true, message: 'Đã xóa đánh giá' })
})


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