import asyncHandler from 'express-async-handler'
import SanPham from '../models/SanPham.js'
import APIFeatures from '../utils/apiFeatures.js'
import { layDuLieuDinhDuongUSDA } from '../utils/usdaService.js'
import { duongDanAnh, laLinkAnhHopLe } from '../config/upload.js'


const parseHinhAnhUrl = (raw) => {
  if (!raw) return []
  return raw
    .split('|||')
    .map(u => u.trim())
    .filter(laLinkAnhHopLe)
    .map(u => ({ url: u, public_id: '' }))
}

// @route GET /api/san-pham 
export const layDanhSachSP = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    SanPham.find({ trang_thai: true }).populate('ma_DM', 'ten_DM'),
    req.query
  ).search().filter().sort().paginate(12)

  const [sanPham, total] = await Promise.all([
    features.query,
    SanPham.countDocuments({ trang_thai: true }),
  ])

  res.json({
    success: true,
    total,
    trang: features.page,
    tong_trang: Math.ceil(total / features.limit),
    data: sanPham,
  })
})



// @route GET /api/san-pham/admin/tat-ca 
export const layTatCaSPAdmin = asyncHandler(async (req, res) => {
  const { tim_kiem, ma_DM, trang_thai, trang = 1, gioi_han = 5 } = req.query
  const filter = {}

  if (tim_kiem) {
    filter.$or = [
      { ten_SP: { $regex: tim_kiem, $options: 'i' } },
      { slug:   { $regex: tim_kiem, $options: 'i' } },
    ]
  }
  if (ma_DM) filter.ma_DM = ma_DM


  if (trang_thai !== undefined && trang_thai !== '') {
    if (trang_thai === 'sap_het') {
      filter.trang_thai = true
      filter.so_luong_ton = { $gt: 0, $lte: 10 }
    } else if (trang_thai === 'het_hang') {
      filter.so_luong_ton = 0
    } else if (trang_thai === 'dang_ban') {
      filter.trang_thai = true
      filter.so_luong_ton = { $gt: 10 }
    } else if (trang_thai === 'tam_ngung') {
      filter.trang_thai = false
    } else if (trang_thai === 'noi_bat') {
      filter.noi_bat = true
    }

  }

  const skip = (Number(trang) - 1) * Number(gioi_han)


  const [sanPham, total, tongSP, dangKD, sapHet, noiBat] = await Promise.all([
    SanPham.find(filter)
      .populate('ma_DM', 'ten_DM')
      .populate('ma_NCC', 'ten_NCC')
      .sort('-ngay_tao')
      .skip(skip)
      .limit(Number(gioi_han)),
    SanPham.countDocuments(filter),
    SanPham.countDocuments({}),
    SanPham.countDocuments({ trang_thai: true, so_luong_ton: { $gt: 10 } }),
    SanPham.countDocuments({ trang_thai: true, so_luong_ton: { $gt: 0, $lte: 10 } }),
    SanPham.countDocuments({ noi_bat: true }),
  ])


  const giaTriKhoAgg = await SanPham.aggregate([
    { $group: { _id: null, total: { $sum: { $multiply: ['$so_luong_ton', '$gia_goc'] } } } }
  ])
  const giaTriKho = giaTriKhoAgg[0]?.total || 0

  res.json({
    success: true,
    total,
    trang: Number(trang),
    tong_trang: Math.ceil(total / Number(gioi_han)),
    thong_ke: { tong: tongSP, dangKD, sapHet, giaTriKho, noiBat },
    data: sanPham,
  })
})

// @route GET /api/san-pham/noi-bat
export const laySPNoiBat = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.find({ noi_bat: true, trang_thai: true })
    .populate('ma_DM', 'ten_DM').limit(8)
  res.json({ success: true, data: sanPham })
})

// @route GET /api/san-pham/:slug
export const laySPTheoSlug = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.findOne({ slug: req.params.slug, trang_thai: true })
    .populate('ma_DM', 'ten_DM').populate('ma_NCC', 'ten_NCC')
  if (!sanPham) { res.status(404); throw new Error('Không tìm thấy sản phẩm') }
  res.json({ success: true, data: sanPham })
})


const parseLoi_Ich = (raw) => {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [parsed].filter(Boolean)
  } catch {

    return [raw].filter(Boolean)
  }
}

// @route POST /api/san-pham (Admin)
export const themSP = asyncHandler(async (req, res) => {

  const hinhAnhFile = (req.files || []).map(f => ({
    url: duongDanAnh(req, f.filename),
    public_id: f.filename,
  }))


  const hinhAnhUrl = parseHinhAnhUrl(req.body.hinh_anh_url)

  const hinh_anh = [...hinhAnhUrl, ...hinhAnhFile]

  const { gia_ban, phan_tram_giam, loi_ich: loiIchRaw, hinh_anh_url, ...rest } = req.body

  let sanPham = await SanPham.create({
    ...rest,
    gia:            gia_ban || rest.gia,
    phan_tram_giam: parseFloat(phan_tram_giam) || 0,
    hinh_anh,
  })


  const loiIch = parseLoi_Ich(loiIchRaw)
  if (loiIch.length > 0) {
    if (!sanPham.dinh_duong) sanPham.dinh_duong = {}
    sanPham.dinh_duong.loi_ich = loiIch
  }


  let coDuLieuDinhDuong = false
  try {
    const duLieuDD = await layDuLieuDinhDuongUSDA(sanPham.ten_SP)
    if (duLieuDD) {
      sanPham.dinh_duong = {
        ...duLieuDD,
        loi_ich: loiIch.length > 0 ? loiIch : (duLieuDD.loi_ich || []),
      }
      coDuLieuDinhDuong = parseFloat(duLieuDD.calo) > 0
    }
  } catch (error) {
    console.error(`Lỗi lấy dinh dưỡng cho ${sanPham.ten_SP}:`, error.message)
  }

  await sanPham.save()

  res.status(201).json({
    success: true,
    message: `Thêm sản phẩm thành công${coDuLieuDinhDuong ? ' (có dữ liệu dinh dưỡng tự động)' : ''}`,
    data: sanPham,
  })
})

// @route PUT /api/san-pham/:id (Admin)
export const capNhatSP = asyncHandler(async (req, res) => {
  const { gia_ban, phan_tram_giam, loi_ich: loiIchRaw, hinh_anh_url, ...rest } = req.body
  const updateData = { ...rest }

  if (gia_ban)         updateData.gia = parseFloat(gia_ban)
  if (phan_tram_giam !== undefined) updateData.phan_tram_giam = parseFloat(phan_tram_giam) || 0

 
  if (req.files?.length > 0 || hinh_anh_url !== undefined) {
    const hinhAnhFile = (req.files || []).map(f => ({
      url: duongDanAnh(req, f.filename),
      public_id: f.filename,
    }))
    const hinhAnhUrl = parseHinhAnhUrl(hinh_anh_url)
    updateData.hinh_anh = [...hinhAnhUrl, ...hinhAnhFile]
  }


  const loiIch = parseLoi_Ich(loiIchRaw)
  if (loiIch.length > 0) {
    updateData['dinh_duong.loi_ich'] = loiIch
  }

  const sanPhamTruoc = await SanPham.findById(req.params.id).select('ten_SP dinh_duong')
  if (!sanPhamTruoc) { res.status(404); throw new Error('Không tìm thấy sản phẩm') }

  const chuaCoDinhDuong = !sanPhamTruoc.dinh_duong?.calo || parseFloat(sanPhamTruoc.dinh_duong.calo) === 0
  const doiTen = updateData.ten_SP && updateData.ten_SP !== sanPhamTruoc.ten_SP
  let coDuLieuDinhDuongMoi = false

  if (chuaCoDinhDuong || doiTen) {
    try {
      const tenTraCuu = updateData.ten_SP || sanPhamTruoc.ten_SP
      const duLieuDD = await layDuLieuDinhDuongUSDA(tenTraCuu)
      if (duLieuDD) {
        
        const loiIchGiuLai = loiIch.length > 0 ? loiIch : (sanPhamTruoc.dinh_duong?.loi_ich || duLieuDD.loi_ich || [])
        updateData.dinh_duong = { ...duLieuDD, loi_ich: loiIchGiuLai }
        delete updateData['dinh_duong.loi_ich']
        coDuLieuDinhDuongMoi = parseFloat(duLieuDD.calo) > 0
      }
    } catch (error) {
      console.error(`Lỗi lấy lại dinh dưỡng cho ${updateData.ten_SP || sanPhamTruoc.ten_SP}:`, error.message)
    }
  }

  const sanPham = await SanPham.findByIdAndUpdate(req.params.id, updateData, {
    new: true, runValidators: true,
  })
  if (!sanPham) { res.status(404); throw new Error('Không tìm thấy sản phẩm') }
  res.json({
    success: true,
    message: `Cập nhật thành công${coDuLieuDinhDuongMoi ? ' (đã lấy lại dữ liệu dinh dưỡng)' : ''}`,
    data: sanPham,
  })
})

// @route DELETE /api/san-pham/:id (Admin)
export const xoaSP = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.findByIdAndUpdate(req.params.id, { trang_thai: false })
  if (!sanPham) { res.status(404); throw new Error('Không tìm thấy sản phẩm') }
  res.json({ success: true, message: 'Xóa sản phẩm thành công' })
})