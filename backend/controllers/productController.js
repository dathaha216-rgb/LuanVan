import asyncHandler from 'express-async-handler'
import SanPham from '../models/SanPham.js'
import APIFeatures from '../utils/apiFeatures.js'
import { layDuLieuDinhDuongUSDA } from '../utils/usdaService.js'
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

// @route POST /api/san-pham (Admin)
export const themSP = asyncHandler(async (req, res) => {
  const hinhAnh = req.files?.map(f => ({ 
    url: f.path, 
    public_id: f.filename 
  })) || []

  let sanPham = await SanPham.create({ 
    ...req.body, 
    hinh_anh: hinhAnh 
  })

  // === TỰ ĐỘNG LẤY DINH DƯỠNG TỪ USDA ===
  let coDuLieuDinhDuong = false
  try {
    const duLieuDD = await layDuLieuDinhDuongUSDA(sanPham.ten_SP)

    if (duLieuDD) {
      sanPham.dinh_duong = duLieuDD
      await sanPham.save()
      // sanPham.dinh_duong.calo là CHUỖI có sẵn đơn vị (vd "60.1 kcal"), không
      // phải số thuần - so sánh trực tiếp "60.1 kcal" > 0 luôn ra false (NaN).
      // Phải parseFloat lấy phần số trước rồi mới so sánh.
      coDuLieuDinhDuong = parseFloat(duLieuDD.calo) > 0
      console.log(`Đã lấy dinh dưỡng USDA cho: ${sanPham.ten_SP}`)
    }
  } catch (error) {
    console.error(`Lỗi lấy dinh dưỡng cho ${sanPham.ten_SP}:`, error.message)
    // Vẫn tạo sản phẩm thành công dù không có dinh dưỡng
  }

  res.status(201).json({ 
    success: true, 
    message: `Thêm sản phẩm thành công${coDuLieuDinhDuong ? ' (có dữ liệu dinh dưỡng)' : ''}`,
    data: sanPham 
  })
})

// @route PUT /api/san-pham/:id (Admin)
export const capNhatSP = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!sanPham) { res.status(404); throw new Error('Không tìm thấy sản phẩm') }
  res.json({ success: true, message: 'Cập nhật thành công', data: sanPham })
})

// @route DELETE /api/san-pham/:id (Admin)
export const xoaSP = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.findByIdAndUpdate(req.params.id, { trang_thai: false })
  if (!sanPham) { res.status(404); throw new Error('Không tìm thấy sản phẩm') }
  res.json({ success: true, message: 'Xóa sản phẩm thành công' })
})
