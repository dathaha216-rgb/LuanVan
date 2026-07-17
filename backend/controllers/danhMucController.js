import asyncHandler from 'express-async-handler'
import DanhMuc from '../models/DanhMuc.js'

// @desc  Lấy tất cả danh mục (public)
// @route GET /api/danh-muc
export const layTatCaDanhMuc = asyncHandler(async (req, res) => {
  const { tat_ca } = req.query
  const filter = tat_ca === 'true' ? {} : { trang_thai: true }
  const danhMuc = await DanhMuc.find(filter).sort('thu_tu ten_DM')
  res.json({ success: true, total: danhMuc.length, data: danhMuc })
})

// @desc  Lấy 1 danh mục theo id
// @route GET /api/danh-muc/:id
export const layDanhMucTheoId = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.findById(req.params.id)
  if (!danhMuc) { res.status(404); throw new Error('Không tìm thấy danh mục') }
  res.json({ success: true, data: danhMuc })
})

// @desc  Thêm danh mục (Admin)
// @route POST /api/danh-muc
export const themDanhMuc = asyncHandler(async (req, res) => {
  const { ten_DM, mo_ta, thu_tu } = req.body
  const ton_tai = await DanhMuc.findOne({ ten_DM: ten_DM.trim() })
  if (ton_tai) { res.status(400); throw new Error('Tên danh mục đã tồn tại') }

  const hinh_anh = req.file?.path || ''
  const danhMuc = await DanhMuc.create({ ten_DM, mo_ta, thu_tu, hinh_anh })
  res.status(201).json({ success: true, message: 'Thêm danh mục thành công', data: danhMuc })
})

// @desc  Cập nhật danh mục (Admin)
// @route PUT /api/danh-muc/:id
export const capNhatDanhMuc = asyncHandler(async (req, res) => {
  const updateData = { ...req.body }
  if (req.file?.path) updateData.hinh_anh = req.file.path

  const danhMuc = await DanhMuc.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  })
  if (!danhMuc) { res.status(404); throw new Error('Không tìm thấy danh mục') }
  res.json({ success: true, message: 'Cập nhật danh mục thành công', data: danhMuc })
})

// @desc  Xóa danh mục (ẩn - Admin)
// @route DELETE /api/danh-muc/:id
export const xoaDanhMuc = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.findByIdAndUpdate(
    req.params.id,
    { trang_thai: false },
    { new: true }
  )
  if (!danhMuc) { res.status(404); throw new Error('Không tìm thấy danh mục') }
  res.json({ success: true, message: 'Xóa danh mục thành công' })
})
