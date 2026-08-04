import asyncHandler from 'express-async-handler'
import DanhMuc from '../models/DanhMuc.js'
import { duongDanAnh, laLinkAnhHopLe } from '../config/upload.js'

const GIOI_HAN_MAC_DINH = 5


// @route GET /api/danh-muc
export const layTatCaDanhMuc = asyncHandler(async (req, res) => {
  const { tat_ca, trang = 1, gioi_han = GIOI_HAN_MAC_DINH, tim_kiem, trang_thai } = req.query

  const filter = tat_ca === 'true' ? {} : { trang_thai: true }

  if (tat_ca === 'true' && trang_thai !== undefined && trang_thai !== '') {
    filter.trang_thai = trang_thai === 'true'
  }

  if (tim_kiem) {
    filter.ten_DM = { $regex: tim_kiem, $options: 'i' }
  }

  const skip = (Number(trang) - 1) * Number(gioi_han)

  const [danhMuc, total] = await Promise.all([
    DanhMuc.find(filter).sort('thu_tu ten_DM').skip(skip).limit(Number(gioi_han)),
    DanhMuc.countDocuments(filter),
  ])

  res.json({
    success: true,
    total,
    trang: Number(trang),
    tong_trang: Math.ceil(total / Number(gioi_han)),
    data: danhMuc,
  })
})


// @route GET /api/danh-muc/tat-ca
export const layTatCaDanhMucKhongPhanTrang = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.find({ trang_thai: true }).sort('thu_tu ten_DM').select('ten_DM hinh_anh')
  res.json({ success: true, total: danhMuc.length, data: danhMuc })
})


// @route GET /api/danh-muc/:id
export const layDanhMucTheoId = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.findById(req.params.id)
  if (!danhMuc) { res.status(404); throw new Error('Không tìm thấy danh mục') }
  res.json({ success: true, data: danhMuc })
})


// @route POST /api/danh-muc
export const themDanhMuc = asyncHandler(async (req, res) => {
  const { ten_DM, mo_ta, thu_tu, hinh_anh_url } = req.body
  const ton_tai = await DanhMuc.findOne({ ten_DM: ten_DM.trim() })
  if (ton_tai) { res.status(400); throw new Error('Tên danh mục đã tồn tại') }

  let hinh_anh = ''
  if (req.file) {
    hinh_anh = duongDanAnh(req, req.file.filename)
  } else if (laLinkAnhHopLe(hinh_anh_url)) {
    hinh_anh = hinh_anh_url.trim()
  }

  const danhMuc = await DanhMuc.create({ ten_DM, mo_ta, thu_tu, hinh_anh })
  res.status(201).json({ success: true, message: 'Thêm danh mục thành công', data: danhMuc })
})


// @route PUT /api/danh-muc/:id
export const capNhatDanhMuc = asyncHandler(async (req, res) => {
  const updateData = { ...req.body }
  const linkAnh = updateData.hinh_anh_url
  delete updateData.hinh_anh_url

  if (req.file) {
    updateData.hinh_anh = duongDanAnh(req, req.file.filename)
  } else if (laLinkAnhHopLe(linkAnh)) {
    updateData.hinh_anh = linkAnh.trim()
  }

  const danhMuc = await DanhMuc.findByIdAndUpdate(req.params.id, updateData, {
    new: true, runValidators: true,
  })
  if (!danhMuc) { res.status(404); throw new Error('Không tìm thấy danh mục') }
  res.json({ success: true, message: 'Cập nhật danh mục thành công', data: danhMuc })
})


// @route DELETE /api/danh-muc/:id
export const xoaDanhMuc = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.findByIdAndUpdate(
    req.params.id, { trang_thai: false }, { new: true }
  )
  if (!danhMuc) { res.status(404); throw new Error('Không tìm thấy danh mục') }
  res.json({ success: true, message: 'Xóa danh mục thành công' })
})