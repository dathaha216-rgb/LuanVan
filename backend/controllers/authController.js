import crypto from 'crypto'
import asyncHandler from 'express-async-handler'
import NguoiDung from '../models/NguoiDung.js'
import generateToken from '../utils/generateToken.js'
import sendEmail from '../utils/sendEmail.js'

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

// @desc    Cập nhật thông tin (có thể kèm ảnh đại diện)
// @route   PUT /api/auth/thong-tin-ca-nhan
export const capNhatThongTin = asyncHandler(async (req, res) => {
  const { ho_ten, so_dien_thoai } = req.body
  const updateData = { ho_ten, so_dien_thoai }

  // Nếu có upload file (route gắn middleware upload.single('anh_dai_dien'))
  // thì cập nhật luôn avatar - trước đây field này tồn tại trên model và
  // được trả về khi đăng nhập nhưng không có cách nào để user tự đổi.
  if (req.file?.path) {
    updateData.anh_dai_dien = req.file.path
  }

  const nguoiDung = await NguoiDung.findByIdAndUpdate(
    req.user._id,
    updateData,
    { new: true, runValidators: true }
  )
  res.json({ success: true, message: 'Cập nhật thành công', data: nguoiDung })
})

// @desc    Quên mật khẩu - tạo token đặt lại mật khẩu và gửi email
// @route   POST /api/auth/quen-mat-khau
export const quenMatKhau = asyncHandler(async (req, res) => {
  const { email } = req.body

  if (!email) {
    res.status(400)
    throw new Error('Vui lòng nhập email')
  }

  const nguoiDung = await NguoiDung.findOne({ email })

  // Không tiết lộ việc email có tồn tại trong hệ thống hay không
  // (tránh lộ thông tin cho kẻ dò quét email người dùng)
  if (!nguoiDung) {
    return res.json({
      success: true,
      message: 'Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi',
    })
  }

  // Sinh token ngẫu nhiên gửi cho user, nhưng chỉ lưu bản ĐÃ HASH vào DB.
  // Nếu DB bị lộ thì kẻ tấn công cũng không dùng được token gốc.
  const resetToken = crypto.randomBytes(32).toString('hex')
  nguoiDung.reset_password_token = crypto.createHash('sha256').update(resetToken).digest('hex')
  nguoiDung.reset_password_expire = Date.now() + 30 * 60 * 1000 // 30 phút

  await nguoiDung.save({ validateBeforeSave: false })

  const resetUrl = `${process.env.CLIENT_URL}/dat-lai-mat-khau/${resetToken}`

  try {
    await sendEmail({
      to: nguoiDung.email,
      subject: 'Yêu cầu đặt lại mật khẩu - Fruit Shop',
      html: `
        <p>Xin chào ${nguoiDung.ho_ten},</p>
        <p>Bạn (hoặc ai đó) vừa yêu cầu đặt lại mật khẩu cho tài khoản Fruit Shop.</p>
        <p>Nhấn vào liên kết dưới đây để đặt lại mật khẩu (liên kết hết hạn sau 30 phút):</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>Nếu bạn không yêu cầu việc này, vui lòng bỏ qua email này.</p>
      `,
    })

    res.json({
      success: true,
      message: 'Hướng dẫn đặt lại mật khẩu đã được gửi đến email của bạn',
    })
  } catch (error) {
    // Gửi mail thất bại -> hủy token để không "treo" token không dùng được
    nguoiDung.reset_password_token = undefined
    nguoiDung.reset_password_expire = undefined
    await nguoiDung.save({ validateBeforeSave: false })

    console.error('Lỗi gửi email quên mật khẩu:', error.message)
    res.status(500)
    throw new Error('Không thể gửi email lúc này, vui lòng thử lại sau')
  }
})

// @desc    Đặt lại mật khẩu bằng token nhận từ email
// @route   PUT /api/auth/dat-lai-mat-khau/:token
export const datLaiMatKhau = asyncHandler(async (req, res) => {
  const { mat_khau_moi } = req.body

  if (!mat_khau_moi || mat_khau_moi.length < 6) {
    res.status(400)
    throw new Error('Mật khẩu mới phải ít nhất 6 ký tự')
  }

  // Hash token nhận từ URL để so khớp với bản đã hash lưu trong DB
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex')

  const nguoiDung = await NguoiDung.findOne({
    reset_password_token: hashedToken,
    reset_password_expire: { $gt: Date.now() },
  })

  if (!nguoiDung) {
    res.status(400)
    throw new Error('Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn')
  }

  // pre('save') trên model sẽ tự hash mật khẩu mới vì field mat_khau bị thay đổi
  nguoiDung.mat_khau = mat_khau_moi
  nguoiDung.reset_password_token = undefined
  nguoiDung.reset_password_expire = undefined
  await nguoiDung.save()

  res.json({ success: true, message: 'Đặt lại mật khẩu thành công, vui lòng đăng nhập lại' })
})
