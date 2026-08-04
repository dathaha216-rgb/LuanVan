import asyncHandler from 'express-async-handler'
import ThongBao from '../models/ThongBao.js'


// @route GET /api/thong-bao
export const layThongBaoCuaToi = asyncHandler(async (req, res) => {
 
  const [thongBao, chua_doc, total] = await Promise.all([
    ThongBao.find({ ma_ND: req.user._id }).sort('-ngay_tao').limit(30),
    ThongBao.countDocuments({ ma_ND: req.user._id, da_doc: false }),
    ThongBao.countDocuments({ ma_ND: req.user._id }),
  ])

  res.json({ success: true, chua_doc, total, data: thongBao })
})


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


// @route PUT /api/thong-bao/doc-tat-ca
export const docTatCa = asyncHandler(async (req, res) => {
  await ThongBao.updateMany({ ma_ND: req.user._id, da_doc: false }, { da_doc: true })
  res.json({ success: true, message: 'Đã đánh dấu tất cả là đã đọc' })
})


// @route DELETE /api/thong-bao/:id
export const xoaThongBao = asyncHandler(async (req, res) => {
  const tb = await ThongBao.findOneAndDelete({ _id: req.params.id, ma_ND: req.user._id })
  if (!tb) { res.status(404); throw new Error('Không tìm thấy thông báo') }
  res.json({ success: true, message: 'Đã xóa thông báo' })
})


export const guiThongBao = async ({ ma_ND, tieu_de, noi_dung, loai, lien_ket }) => {
  try {
    await ThongBao.create({ ma_ND, tieu_de, noi_dung, loai: loai || 'he_thong', lien_ket: lien_ket || '' })
  } catch (err) {
    console.error('Lỗi gửi thông báo:', err.message)
  }
}


export const guiThongBaoHangLoat = async ({ maNDList, tieu_de, noi_dung, loai, lien_ket }) => {
  if (!Array.isArray(maNDList) || maNDList.length === 0) return
  try {
    const banGhi = maNDList.map((ma_ND) => ({
      ma_ND, tieu_de, noi_dung, loai: loai || 'he_thong', lien_ket: lien_ket || '',
    }))
    await ThongBao.insertMany(banGhi)
  } catch (err) {
    console.error('Lỗi gửi thông báo hàng loạt:', err.message)
  }
}