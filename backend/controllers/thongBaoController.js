import asyncHandler from 'express-async-handler'
import ThongBao from '../models/ThongBao.js'

// @desc  Lấy thông báo của tôi
// @route GET /api/thong-bao
export const layThongBaoCuaToi = asyncHandler(async (req, res) => {
  const thongBao = await ThongBao.find({ ma_ND: req.user._id })
    .sort('-ngay_tao')
    .limit(30)

  const chua_doc = thongBao.filter(tb => !tb.da_doc).length

  res.json({ success: true, chua_doc, total: thongBao.length, data: thongBao })
})

// @desc  Đánh dấu 1 thông báo đã đọc
// @route PUT /api/thong-bao/:id/doc
export const danhDauDaDoc = asyncHandler(async (req, res) => {
  const tb = await ThongBao.findOneAndUpdate(
    { _id: req.params.id, ma_ND: req.user._id },
    { da_doc: true },
    { new: true }
  )
  if (!tb) { res.status(404); throw new Error('Không tìm thấy thông báo') }
  res.json({ success: true, message: 'Đã đánh dấu đọc', data: tb })
})

// @desc  Đánh dấu tất cả đã đọc
// @route PUT /api/thong-bao/doc-tat-ca
export const docTatCa = asyncHandler(async (req, res) => {
  await ThongBao.updateMany({ ma_ND: req.user._id, da_doc: false }, { da_doc: true })
  res.json({ success: true, message: 'Đã đánh dấu tất cả là đã đọc' })
})

// @desc  Xóa 1 thông báo
// @route DELETE /api/thong-bao/:id
export const xoaThongBao = asyncHandler(async (req, res) => {
  const tb = await ThongBao.findOneAndDelete({ _id: req.params.id, ma_ND: req.user._id })
  if (!tb) { res.status(404); throw new Error('Không tìm thấy thông báo') }
  res.json({ success: true, message: 'Đã xóa thông báo' })
})

// ─────────────────────────────────────────────────────────────────────────────
// Helper dùng nội bộ (không phải route) - gọi từ orderController khi cần
// ─────────────────────────────────────────────────────────────────────────────
export const guiThongBao = async ({ ma_ND, tieu_de, noi_dung, loai, lien_ket }) => {
  try {
    await ThongBao.create({ ma_ND, tieu_de, noi_dung, loai: loai || 'he_thong', lien_ket: lien_ket || '' })
  } catch (err) {
    console.error('Lỗi gửi thông báo:', err.message)
  }
}
