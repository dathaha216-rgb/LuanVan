import asyncHandler from 'express-async-handler'
import NhaCungCap from '../models/NhaCungCap.js'

// @desc  Lấy tất cả nhà cung cấp (Admin)
// @route GET /api/nha-cung-cap
export const layTatCaNCC = asyncHandler(async (req, res) => {
  const { tat_ca, tim_kiem } = req.query
  const filter = tat_ca === 'true' ? {} : { trang_thai: true }

  if (tim_kiem) {
    filter.$or = [
      { ten_NCC: { $regex: tim_kiem, $options: 'i' } },
      { nguoi_dai_dien: { $regex: tim_kiem, $options: 'i' } },
    ]
  }

  const ncc = await NhaCungCap.find(filter).sort('-ngay_tao')
  res.json({ success: true, total: ncc.length, data: ncc })
})

// @desc  Lấy 1 nhà cung cấp
// @route GET /api/nha-cung-cap/:id
export const layNCCTheoId = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.findById(req.params.id)
  if (!ncc) { res.status(404); throw new Error('Không tìm thấy nhà cung cấp') }
  res.json({ success: true, data: ncc })
})

// @desc  Thêm nhà cung cấp (Admin)
// @route POST /api/nha-cung-cap
export const themNCC = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.create(req.body)
  res.status(201).json({ success: true, message: 'Thêm nhà cung cấp thành công', data: ncc })
})

// @desc  Cập nhật nhà cung cấp (Admin)
// @route PUT /api/nha-cung-cap/:id
export const capNhatNCC = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
  if (!ncc) { res.status(404); throw new Error('Không tìm thấy nhà cung cấp') }
  res.json({ success: true, message: 'Cập nhật thành công', data: ncc })
})

// @desc  Xóa nhà cung cấp (ẩn - Admin)
// @route DELETE /api/nha-cung-cap/:id
export const xoaNCC = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.findByIdAndUpdate(
    req.params.id,
    { trang_thai: false },
    { new: true }
  )
  if (!ncc) { res.status(404); throw new Error('Không tìm thấy nhà cung cấp') }
  res.json({ success: true, message: 'Xóa nhà cung cấp thành công' })
})
