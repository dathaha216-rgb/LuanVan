import asyncHandler from 'express-async-handler'
import NhaCungCap from '../models/NhaCungCap.js'
import SanPham from '../models/SanPham.js'


// @route GET /api/nha-cung-cap
export const layTatCaNCC = asyncHandler(async (req, res) => {
  const { tat_ca, trang_thai, tim_kiem } = req.query

  const filter = {}
  if (trang_thai === 'true' || trang_thai === 'false') {
    filter.trang_thai = trang_thai === 'true'
  } else if (tat_ca !== 'true') {
    filter.trang_thai = true
  }

  if (tim_kiem) {
    filter.$or = [
      { ten_NCC: { $regex: tim_kiem, $options: 'i' } },
      { nguoi_dai_dien: { $regex: tim_kiem, $options: 'i' } },
    ]
  }

  const [ncc, soLuongTheoNCC, tongSoNCC, dangHopTac] = await Promise.all([
    NhaCungCap.find(filter).sort('-ngay_tao'),
    SanPham.aggregate([
      { $match: { trang_thai: true, ma_NCC: { $ne: null } } },
      { $group: { _id: '$ma_NCC', so_luong: { $sum: 1 } } },
    ]),
    NhaCungCap.countDocuments(),
    NhaCungCap.countDocuments({ trang_thai: true }),
  ])

  const demTheoNCC = Object.fromEntries(soLuongTheoNCC.map((d) => [String(d._id), d.so_luong]))

  const data = ncc.map((n) => ({
    ...n.toObject(),
    so_luong_san_pham: demTheoNCC[n._id.toString()] || 0,
  }))

  res.json({
    success: true,
    total: data.length,
    thong_ke: {
      tong_ncc:        tongSoNCC,
      dang_hop_tac:    dangHopTac,
      ngung_hop_tac:   tongSoNCC - dangHopTac,
      tong_san_pham:   soLuongTheoNCC.reduce((acc, d) => acc + d.so_luong, 0),
    },
    data,
  })
})


// @route GET /api/nha-cung-cap/:id
export const layNCCTheoId = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.findById(req.params.id)
  if (!ncc) { res.status(404); throw new Error('Không tìm thấy nhà cung cấp') }
  res.json({ success: true, data: ncc })
})


// @route POST /api/nha-cung-cap
export const themNCC = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.create(req.body)
  res.status(201).json({ success: true, message: 'Thêm nhà cung cấp thành công', data: ncc })
})


// @route PUT /api/nha-cung-cap/:id
export const capNhatNCC = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
  if (!ncc) { res.status(404); throw new Error('Không tìm thấy nhà cung cấp') }
  res.json({ success: true, message: 'Cập nhật thành công', data: ncc })
})


// @route PUT /api/nha-cung-cap/:id/trang-thai
export const capNhatTrangThaiNCC = asyncHandler(async (req, res) => {
  const ncc = await NhaCungCap.findById(req.params.id)
  if (!ncc) { res.status(404); throw new Error('Không tìm thấy nhà cung cấp') }

  ncc.trang_thai = !ncc.trang_thai
  await ncc.save()

  res.json({
    success: true,
    message: `Đã chuyển "${ncc.ten_NCC}" sang trạng thái ${ncc.trang_thai ? 'đang hợp tác' : 'ngừng hợp tác'}`,
    data: ncc,
  })
})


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
