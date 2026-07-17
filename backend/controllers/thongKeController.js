import asyncHandler from 'express-async-handler'
import DonHang from '../models/DonHang.js'
import SanPham from '../models/SanPham.js'
import NguoiDung from '../models/NguoiDung.js'
import PhieuNhap from '../models/PhieuNhap.js'

// @desc  Thống kê tổng quan dashboard
// @route GET /api/thong-ke/tong-quan
export const thongKeTongQuan = asyncHandler(async (req, res) => {
  const homNay = new Date()
  homNay.setHours(0, 0, 0, 0)
  const ngayMai = new Date(homNay)
  ngayMai.setDate(ngayMai.getDate() + 1)

  const [
    tongDonHang,
    donHangHomNay,
    tongKhachHang,
    khachHangMoi,
    tongSanPham,
    spSapHet,
    doanhThuHomNay,
    doanhThuThang,
  ] = await Promise.all([
    DonHang.countDocuments(),
    DonHang.countDocuments({ ngay_tao: { $gte: homNay, $lt: ngayMai } }),
    NguoiDung.countDocuments({ vai_tro: 'khach_hang' }),
    NguoiDung.countDocuments({ vai_tro: 'khach_hang', ngay_tao: { $gte: homNay } }),
    SanPham.countDocuments({ trang_thai: true }),
    SanPham.countDocuments({ so_luong_ton: { $lte: 10 }, trang_thai: true }),
    DonHang.aggregate([
      { $match: { ngay_tao: { $gte: homNay, $lt: ngayMai }, trang_thai_DH: { $ne: 'da_huy' } } },
      { $group: { _id: null, tong: { $sum: '$tong_thanh_toan' } } },
    ]),
    DonHang.aggregate([
      {
        $match: {
          ngay_tao: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
          trang_thai_DH: { $ne: 'da_huy' },
        },
      },
      { $group: { _id: null, tong: { $sum: '$tong_thanh_toan' } } },
    ]),
  ])

  res.json({
    success: true,
    data: {
      don_hang:       { tong: tongDonHang, hom_nay: donHangHomNay },
      khach_hang:     { tong: tongKhachHang, moi_hom_nay: khachHangMoi },
      san_pham:       { tong: tongSanPham, sap_het: spSapHet },
      doanh_thu:      {
        hom_nay: doanhThuHomNay[0]?.tong ?? 0,
        thang_nay: doanhThuThang[0]?.tong ?? 0,
      },
    },
  })
})

// @desc  Doanh thu theo ngày trong 30 ngày gần nhất
// @route GET /api/thong-ke/doanh-thu
export const thongKeDoanhThu = asyncHandler(async (req, res) => {
  const { theo } = req.query // 'ngay' | 'thang'
  const ngayBatDau = new Date()
  ngayBatDau.setDate(ngayBatDau.getDate() - (theo === 'thang' ? 365 : 30))
  ngayBatDau.setHours(0, 0, 0, 0)

  const groupId = theo === 'thang'
    ? { nam: { $year: '$ngay_tao' }, thang: { $month: '$ngay_tao' } }
    : { nam: { $year: '$ngay_tao' }, thang: { $month: '$ngay_tao' }, ngay: { $dayOfMonth: '$ngay_tao' } }

  const data = await DonHang.aggregate([
    { $match: { ngay_tao: { $gte: ngayBatDau }, trang_thai_DH: { $ne: 'da_huy' } } },
    { $group: { _id: groupId, doanh_thu: { $sum: '$tong_thanh_toan' }, so_don: { $sum: 1 } } },
    { $sort: { '_id.nam': 1, '_id.thang': 1, '_id.ngay': 1 } },
  ])

  res.json({ success: true, data })
})

// @desc  Top sản phẩm bán chạy
// @route GET /api/thong-ke/san-pham-ban-chay
export const topSanPhamBanChay = asyncHandler(async (req, res) => {
  const { gioi_han = 10 } = req.query

  const data = await SanPham.find({ trang_thai: true })
    .select('ten_SP da_ban gia hinh_anh ma_DM')
    .populate('ma_DM', 'ten_DM')
    .sort('-da_ban')
    .limit(Number(gioi_han))

  res.json({ success: true, data })
})

// @desc  Thống kê đơn hàng theo trạng thái
// @route GET /api/thong-ke/don-hang-trang-thai
export const thongKeDonHangTheoTrangThai = asyncHandler(async (req, res) => {
  const data = await DonHang.aggregate([
    { $group: { _id: '$trang_thai_DH', so_luong: { $sum: 1 } } },
    { $sort: { so_luong: -1 } },
  ])

  res.json({ success: true, data })
})

// @desc  Thống kê nhập kho theo tháng
// @route GET /api/thong-ke/nhap-kho
export const thongKeNhapKho = asyncHandler(async (req, res) => {
  const namHienTai = new Date().getFullYear()

  const data = await PhieuNhap.aggregate([
    { $match: { ngay_nhap: { $gte: new Date(`${namHienTai}-01-01`) } } },
    {
      $group: {
        _id: { thang: { $month: '$ngay_nhap' } },
        tong_tien: { $sum: '$tong_tien_nhap' },
        so_phieu:  { $sum: 1 },
      },
    },
    { $sort: { '_id.thang': 1 } },
  ])

  res.json({ success: true, data })
})
