import asyncHandler from 'express-async-handler'
import NguoiDung from '../models/NguoiDung.js'
import generateToken from '../utils/generateToken.js'

// @desc    Đăng ký tài khoản
// @route   POST /api/auth/dang-ky
export const dangKy = asyncHandler(async (req, res) => {
  const { ho_ten, email, mat_khau } = req.body

  const daToTai = await NguoiDung.findOne({ email })
  if (daToTai) {
    res.status(400)
    throw new Error('Email đã được sử dụng')
  }

  const nguoiDung = await NguoiDung.create({ ho_ten, email, mat_khau })
  const token = generateToken(res, nguoiDung)

  res.status(201).json({
    success: true,
    message: 'Đăng ký thành công',
    data: {
      _id:    nguoiDung._id,
      ho_ten: nguoiDung.ho_ten,
      email:  nguoiDung.email,
      vai_tro: nguoiDung.vai_tro,
      token,
    },
  })
})

// @desc    Đăng nhập
// @route   POST /api/auth/dang-nhap
export const dangNhap = asyncHandler(async (req, res) => {
  const { email, mat_khau } = req.body

  if (!email || !mat_khau) {
    res.status(400)
    throw new Error('Vui lòng nhập email và mật khẩu')
  }

  const nguoiDung = await NguoiDung.findOne({ email }).select('+mat_khau')
  if (!nguoiDung || !(await nguoiDung.kiemTraMatKhau(mat_khau))) {
    res.status(401)
    throw new Error('Email hoặc mật khẩu không chính xác')
  }

  if (!nguoiDung.trang_thai) {
    res.status(403)
    throw new Error('Tài khoản đã bị khóa, vui lòng liên hệ hỗ trợ')
  }

  const token = generateToken(res, nguoiDung)

  res.json({
    success: true,
    message: 'Đăng nhập thành công',
    data: {
      _id:    nguoiDung._id,
      ho_ten: nguoiDung.ho_ten,
      email:  nguoiDung.email,
      vai_tro: nguoiDung.vai_tro,
      anh_dai_dien: nguoiDung.anh_dai_dien,
      token,
    },
  })
})

// @desc    Đăng xuất
// @route   POST /api/auth/dang-xuat
export const dangXuat = asyncHandler(async (req, res) => {
  res.cookie('jwt', '', { httpOnly: true, expires: new Date(0) })
  res.json({ success: true, message: 'Đăng xuất thành công' })
})

// @desc    Lấy thông tin cá nhân
// @route   GET /api/auth/thong-tin-ca-nhan
export const layThongTinCaNhan = asyncHandler(async (req, res) => {
  const nguoiDung = await NguoiDung.findById(req.user._id)
  res.json({ success: true, data: nguoiDung })
})

// @desc    Cập nhật thông tin
// @route   PUT /api/auth/thong-tin-ca-nhan
export const capNhatThongTin = asyncHandler(async (req, res) => {
  const { ho_ten, so_dien_thoai } = req.body
  const nguoiDung = await NguoiDung.findByIdAndUpdate(
    req.user._id,
    { ho_ten, so_dien_thoai },
    { new: true, runValidators: true }
  )
  res.json({ success: true, message: 'Cập nhật thành công', data: nguoiDung })
})

// Placeholder cho chức năng quên/đặt lại mật khẩu
export const quenMatKhau  = asyncHandler(async (req, res) => { res.json({ success: true, message: 'Tính năng đang phát triển' }) })
export const datLaiMatKhau = asyncHandler(async (req, res) => { res.json({ success: true, message: 'Tính năng đang phát triển' }) })
