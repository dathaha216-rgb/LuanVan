import asyncHandler from 'express-async-handler'
import PhieuNhap from '../models/PhieuNhap.js'
import SanPham from '../models/SanPham.js'

// @desc  Lấy tất cả phiếu nhập (Admin)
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

// @desc  Lấy chi tiết 1 phiếu nhập
// @route GET /api/phieu-nhap/:id
export const layChiTietPhieuNhap = asyncHandler(async (req, res) => {
  const phieu = await PhieuNhap.findById(req.params.id)
    .populate('ma_NCC', 'ten_NCC nguoi_dai_dien sdt email dia_chi')
    .populate('ma_ND', 'ho_ten email')
    .populate('chi_tiet.ma_SP', 'ten_SP don_vi hinh_anh')

  if (!phieu) { res.status(404); throw new Error('Không tìm thấy phiếu nhập') }
  res.json({ success: true, data: phieu })
})

// @desc  Tạo phiếu nhập - tự động cộng tồn kho (Admin)
// @route POST /api/phieu-nhap
export const taoPhieuNhap = asyncHandler(async (req, res) => {
  const { ma_NCC, chi_tiet, ghi_chu, ngay_nhap } = req.body

  if (!chi_tiet || chi_tiet.length === 0) {
    res.status(400); throw new Error('Phiếu nhập phải có ít nhất 1 sản phẩm')
  }

  // Lấy ten_SP trực tiếp từ DB thay vì tin dữ liệu client gửi lên:
  // - Trước đây code dùng thẳng item.ten_SP do client gửi, nhưng schema
  //   ChiTietPhieuNhap bắt buộc ten_SP -> nếu client không gửi field này
  //   thì validate sẽ lỗi; còn nếu client gửi sai tên thì dữ liệu lưu sẽ sai lệch.
  // - Đồng thời tận dụng việc query này để kiểm tra ma_SP có tồn tại không.
  const danhSachSP = await SanPham.find({
    _id: { $in: chi_tiet.map(item => item.ma_SP) },
  }).select('ten_SP')

  const tenSPTheoId = Object.fromEntries(
    danhSachSP.map(sp => [sp._id.toString(), sp.ten_SP])
  )

  const chiTietDaDinh = chi_tiet.map(item => {
    const ten_SP = tenSPTheoId[item.ma_SP]
    if (!ten_SP) {
      res.status(400)
      throw new Error(`Sản phẩm với mã ${item.ma_SP} không tồn tại`)
    }
    return {
      ma_SP:         item.ma_SP,
      ten_SP,
      so_luong_nhap: item.so_luong_nhap,
      gia_nhap:      item.gia_nhap,
      thanh_tien:    item.so_luong_nhap * item.gia_nhap,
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

  // Cộng tồn kho cho từng sản phẩm
  await Promise.all(
    chiTietDaDinh.map(item =>
      SanPham.findByIdAndUpdate(item.ma_SP, {
        $inc: { so_luong_ton: item.so_luong_nhap },
      })
    )
  )

  const phieuPopulated = await phieu.populate([
    { path: 'ma_NCC', select: 'ten_NCC' },
    { path: 'chi_tiet.ma_SP', select: 'ten_SP don_vi' },
  ])

  res.status(201).json({ success: true, message: 'Tạo phiếu nhập thành công', data: phieuPopulated })
})

// @desc  Lấy danh sách tồn kho (Admin)
// @route GET /api/phieu-nhap/ton-kho
export const layTonKho = asyncHandler(async (req, res) => {
  const { canh_bao } = req.query

  // canh_bao=true: chỉ lấy SP sắp hết hàng (dưới 10)
  const filter = canh_bao === 'true'
    ? { so_luong_ton: { $lte: 10 }, trang_thai: true }
    : { trang_thai: true }

  const sanPham = await SanPham.find(filter)
    .select('ten_SP so_luong_ton don_vi hinh_anh ma_DM')
    .populate('ma_DM', 'ten_DM')
    .sort('so_luong_ton')

  res.json({ success: true, total: sanPham.length, data: sanPham })
})
