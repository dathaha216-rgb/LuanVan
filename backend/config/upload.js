import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'
import multer from 'multer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Thư mục lưu ảnh: backend/uploads
const THU_MUC_UPLOAD = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(THU_MUC_UPLOAD)) {
  fs.mkdirSync(THU_MUC_UPLOAD, { recursive: true })
}

const DINH_DANG_CHO_PHEP = ['.jpg', '.jpeg', '.png', '.webp']

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, THU_MUC_UPLOAD),
  filename: (req, file, cb) => {
    const duoi = path.extname(file.originalname).toLowerCase()
    const tenNgauNhien = crypto.randomBytes(12).toString('hex')
    cb(null, `${Date.now()}-${tenNgauNhien}${duoi}`)
  },
})

const fileFilter = (req, file, cb) => {
  const duoi = path.extname(file.originalname).toLowerCase()
  if (!DINH_DANG_CHO_PHEP.includes(duoi)) {
    return cb(new Error('Chỉ chấp nhận ảnh định dạng jpg, jpeg, png hoặc webp'))
  }
  cb(null, true)
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // tối đa 5MB / ảnh
})

// Ghép filename đã lưu thành URL đầy đủ để frontend hiển thị được
// (vd: http://localhost:5000/uploads/1719999999-abcd1234.jpg)
export const duongDanAnh = (req, filename) =>
  `${req.protocol}://${req.get('host')}/uploads/${filename}`

// Kiểm tra chuỗi người dùng dán vào có phải link http(s) hợp lệ không
// (dùng khi cho phép nhập link ảnh từ mạng thay vì tải file lên)
export const laLinkAnhHopLe = (chuoi) =>
  typeof chuoi === 'string' && /^https?:\/\/.+/i.test(chuoi.trim())