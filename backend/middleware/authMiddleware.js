import jwt from 'jsonwebtoken'
import asyncHandler from 'express-async-handler'
import NguoiDung from '../models/NguoiDung.js'

// Bảo vệ route - yêu cầu đăng nhập
export const protect = asyncHandler(async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    res.status(401)
    throw new Error('Chưa đăng nhập, vui lòng đăng nhập để tiếp tục')
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET)
  req.user = await NguoiDung.findById(decoded.id).select('-mat_khau')

  if (!req.user) {
    res.status(401)
    throw new Error('Tài khoản không tồn tại')
  }

  next()
})

// Phân quyền theo vai trò
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.vai_tro)) {
      res.status(403)
      throw new Error(`Vai trò '${req.user.vai_tro}' không có quyền truy cập`)
    }
    next()
  }
}
