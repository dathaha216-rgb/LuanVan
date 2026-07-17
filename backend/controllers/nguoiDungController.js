import asyncHandler from 'express-async-handler'
import NguoiDung from '../models/NguoiDung.js'
import bcrypt from 'bcryptjs'

// ═══════════════════════════════════════════
// QUẢN LÝ TÀI KHOẢN (Admin)
// ═══════════════════════════════════════════

// @desc  Lấy tất cả người dùng
// @route GET /api/nguoi-dung
export const layTatCaNguoiDung = asyncHandler(async (req, res) => {
  const { trang = 1, gioi_han = 15, tim_kiem, vai_tro } = req.query
  const skip = (trang - 1) * gioi_han
  const filter = {}

  if (tim_kiem) {
    filter.$or = [
      { ho_ten: { $regex: tim_kiem, $options: 'i' } },
      { email: { $regex: tim_kiem, $options: 'i' } },
    ]
  }
  if (vai_tro) filter.vai_tro = vai_tro

  const [nguoiDung, total] = await Promise.all([
    NguoiDung.find(filter).select('-mat_khau').sort('-ngay_tao').skip(skip).limit(Number(gioi_han)),
    NguoiDung.countDocuments(filter),
  ])

  res.json({ success: true, total, trang: Number(trang), data: nguoiDung })
})

// @desc  Lấy thông tin 1 người dùng
// @route GET /api/nguoi-dung/:id
export const layNguoiDungTheoId = asyncHandler(async (req, res) => {
  const nd = await NguoiDung.findById(req.params.id).select('-mat_khau')
  if (!nd) { res.status(404); throw new Error('Không tìm thấy người dùng') }
  res.json({ success: true, data: nd })
})

// @desc  Khóa / mở khóa tài khoản (Admin)
// @route PUT /api/nguoi-dung/:id/trang-thai
export const capNhatTrangThaiND = asyncHandler(async (req, res) => {
  const nd = await NguoiDung.findById(req.params.id)
  if (!nd) { res.status(404); throw new Error('Không tìm thấy người dùng') }

  // Không cho phép khóa chính mình
  if (nd._id.toString() === req.user._id.toString()) {
    res.status(400); throw new Error('Không thể thay đổi trạng thái tài khoản của chính mình')
  }

  nd.trang_thai = !nd.trang_thai
  await nd.save()

  res.json({
    success: true,
    message: `Tài khoản đã được ${nd.trang_thai ? 'mở khóa' : 'khóa'}`,
    data: { _id: nd._id, trang_thai: nd.trang_thai },
  })
})

// @desc  Cập nhật vai trò người dùng - vd nâng khách hàng lên quản lý (Admin)
//        Trước đây "Quản lý người dùng" chỉ có thể khóa/mở khóa, chưa có
//        cách phân quyền lại vai trò cho 1 tài khoản đã tồn tại.
// @route PUT /api/nguoi-dung/:id/vai-tro
export const capNhatVaiTroND = asyncHandler(async (req, res) => {
  const { vai_tro } = req.body
  const vaiTroHopLe = ['khach_hang', 'quan_ly', 'admin']

  if (!vaiTroHopLe.includes(vai_tro)) {
    res.status(400); throw new Error('Vai trò không hợp lệ')
  }

  const nd = await NguoiDung.findById(req.params.id)
  if (!nd) { res.status(404); throw new Error('Không tìm thấy người dùng') }

  // Không cho phép tự đổi vai trò của chính mình (tránh tự hạ quyền admin
  // hoặc tự nâng quyền theo cách không kiểm soát được)
  if (nd._id.toString() === req.user._id.toString()) {
    res.status(400); throw new Error('Không thể tự thay đổi vai trò của chính mình')
  }

  nd.vai_tro = vai_tro
  await nd.save()

  res.json({
    success: true,
    message: 'Cập nhật vai trò thành công',
    data: { _id: nd._id, vai_tro: nd.vai_tro },
  })
})

// @desc  Đổi mật khẩu (User tự đổi)
// @route PUT /api/nguoi-dung/doi-mat-khau
export const doiMatKhau = asyncHandler(async (req, res) => {
  const { mat_khau_cu, mat_khau_moi } = req.body

  if (!mat_khau_cu || !mat_khau_moi) {
    res.status(400); throw new Error('Vui lòng nhập đầy đủ mật khẩu cũ và mới')
  }
  if (mat_khau_moi.length < 6) {
    res.status(400); throw new Error('Mật khẩu mới phải ít nhất 6 ký tự')
  }

  const nd = await NguoiDung.findById(req.user._id).select('+mat_khau')
  const hopLe = await nd.kiemTraMatKhau(mat_khau_cu)
  if (!hopLe) { res.status(401); throw new Error('Mật khẩu cũ không đúng') }

  nd.mat_khau = mat_khau_moi
  await nd.save()

  res.json({ success: true, message: 'Đổi mật khẩu thành công' })
})

// ═══════════════════════════════════════════
// QUẢN LÝ ĐỊA CHỈ GIAO HÀNG
// ═══════════════════════════════════════════

// @desc  Lấy danh sách địa chỉ
// @route GET /api/nguoi-dung/dia-chi
export const layDanhSachDiaChi = asyncHandler(async (req, res) => {
  const nd = await NguoiDung.findById(req.user._id).select('dia_chi')
  res.json({ success: true, data: nd.dia_chi })
})

// @desc  Thêm địa chỉ mới
// @route POST /api/nguoi-dung/dia-chi
export const themDiaChi = asyncHandler(async (req, res) => {
  const nd = await NguoiDung.findById(req.user._id)
  const { ho_ten, so_dien_thoai, dia_chi, phuong_xa, quan_huyen, tinh_thanh, la_mac_dinh } = req.body

  // Nếu đặt làm mặc định, bỏ mặc định các địa chỉ cũ
  if (la_mac_dinh) {
    nd.dia_chi.forEach(dc => { dc.la_mac_dinh = false })
  }

  nd.dia_chi.push({ ho_ten, so_dien_thoai, dia_chi, phuong_xa, quan_huyen, tinh_thanh, la_mac_dinh: !!la_mac_dinh })
  await nd.save()

  res.status(201).json({ success: true, message: 'Thêm địa chỉ thành công', data: nd.dia_chi })
})

// @desc  Cập nhật địa chỉ
// @route PUT /api/nguoi-dung/dia-chi/:diaChiId
export const capNhatDiaChi = asyncHandler(async (req, res) => {
  const nd = await NguoiDung.findById(req.user._id)
  const dc = nd.dia_chi.id(req.params.diaChiId)
  if (!dc) { res.status(404); throw new Error('Không tìm thấy địa chỉ') }

  const { ho_ten, so_dien_thoai, dia_chi, phuong_xa, quan_huyen, tinh_thanh, la_mac_dinh } = req.body

  if (la_mac_dinh) {
    nd.dia_chi.forEach(d => { d.la_mac_dinh = false })
  }

  Object.assign(dc, { ho_ten, so_dien_thoai, dia_chi, phuong_xa, quan_huyen, tinh_thanh, la_mac_dinh: !!la_mac_dinh })
  await nd.save()

  res.json({ success: true, message: 'Cập nhật địa chỉ thành công', data: nd.dia_chi })
})

// @desc  Xóa địa chỉ
// @route DELETE /api/nguoi-dung/dia-chi/:diaChiId
export const xoaDiaChi = asyncHandler(async (req, res) => {
  const nd = await NguoiDung.findById(req.user._id)
  const dc = nd.dia_chi.id(req.params.diaChiId)
  if (!dc) { res.status(404); throw new Error('Không tìm thấy địa chỉ') }

  dc.deleteOne()
  await nd.save()

  res.json({ success: true, message: 'Xóa địa chỉ thành công', data: nd.dia_chi })
})

// @desc  Đặt địa chỉ mặc định
// @route PUT /api/nguoi-dung/dia-chi/:diaChiId/mac-dinh
export const datDiaChiMacDinh = asyncHandler(async (req, res) => {
  const nd = await NguoiDung.findById(req.user._id)
  const dc = nd.dia_chi.id(req.params.diaChiId)
  if (!dc) { res.status(404); throw new Error('Không tìm thấy địa chỉ') }

  nd.dia_chi.forEach(d => { d.la_mac_dinh = false })
  dc.la_mac_dinh = true
  await nd.save()

  res.json({ success: true, message: 'Đã đặt địa chỉ mặc định', data: nd.dia_chi })
})
