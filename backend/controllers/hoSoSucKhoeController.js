import asyncHandler from 'express-async-handler'
import HoSoSucKhoe from '../models/HoSoSucKhoe.js'

// @desc  Lấy hồ sơ sức khỏe của tôi
// @route GET /api/ho-so-suc-khoe
export const layHoSoCuaToi = asyncHandler(async (req, res) => {
  const hoSo = await HoSoSucKhoe.findOne({ ma_ND: req.user._id })
  res.json({ success: true, data: hoSo || null })
})

// @desc  Tạo hoặc cập nhật hồ sơ sức khỏe (upsert)
// @route PUT /api/ho-so-suc-khoe
export const capNhatHoSo = asyncHandler(async (req, res) => {
  const { tuoi, gioi_tinh, can_nang, chieu_cao, tinh_trang_suc_khoe, muc_tieu_dinh_duong, di_ung } = req.body

  const hoSo = await HoSoSucKhoe.findOneAndUpdate(
    { ma_ND: req.user._id },
    { tuoi, gioi_tinh, can_nang, chieu_cao, tinh_trang_suc_khoe, muc_tieu_dinh_duong, di_ung },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  )

  res.json({ success: true, message: 'Cập nhật hồ sơ sức khỏe thành công', data: hoSo })
})

// @desc  Xóa hồ sơ sức khỏe
// @route DELETE /api/ho-so-suc-khoe
export const xoaHoSo = asyncHandler(async (req, res) => {
  await HoSoSucKhoe.findOneAndDelete({ ma_ND: req.user._id })
  res.json({ success: true, message: 'Đã xóa hồ sơ sức khỏe' })
})
