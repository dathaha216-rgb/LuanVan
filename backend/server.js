import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import cookieParser from 'cookie-parser'

import connectDB from './config/db.js'
import { notFound, errorHandler } from './middleware/errorMiddleware.js'

// Routes có sẵn
import authRoutes    from './routes/authRoutes.js'
import productRoutes from './routes/productRoutes.js'
import orderRoutes   from './routes/orderRoutes.js'
import cartRoutes    from './routes/cartRoutes.js'
import aiRoutes      from './routes/aiRoutes.js'

// Routes bổ sung mới
import danhMucRoutes    from './routes/danhMucRoutes.js'
import danhGiaRoutes    from './routes/danhGiaRoutes.js'
import yeuThichRoutes   from './routes/yeuThichRoutes.js'
import nguoiDungRoutes  from './routes/nguoiDungRoutes.js'
import nhaCungCapRoutes from './routes/nhaCungCapRoutes.js'
import phieuNhapRoutes  from './routes/phieuNhapRoutes.js'
import thongBaoRoutes   from './routes/thongBaoRoutes.js'
import hoSoSucKhoeRoutes from './routes/hoSoSucKhoeRoutes.js'
import khuyenMaiRoutes  from './routes/khuyenMaiRoutes.js'
import thongKeRoutes    from './routes/thongKeRoutes.js'

dotenv.config()
connectDB()

const app = express()

// ── Middleware ──
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// Rate limiting: 100 request / 15 phút mỗi IP
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Quá nhiều yêu cầu, vui lòng thử lại sau 15 phút' },
}))

// ── Routes cũ ──
app.use('/api/auth',       authRoutes)
app.use('/api/san-pham',   productRoutes)
app.use('/api/don-hang',   orderRoutes)
app.use('/api/gio-hang',   cartRoutes)
app.use('/api/ai',         aiRoutes)

// ── Routes mới bổ sung ──
app.use('/api/danh-muc',      danhMucRoutes)
app.use('/api/danh-gia',      danhGiaRoutes)
app.use('/api/yeu-thich',     yeuThichRoutes)
app.use('/api/nguoi-dung',    nguoiDungRoutes)
app.use('/api/nha-cung-cap',  nhaCungCapRoutes)
app.use('/api/phieu-nhap',    phieuNhapRoutes)
app.use('/api/thong-bao',     thongBaoRoutes)
app.use('/api/ho-so-suc-khoe', hoSoSucKhoeRoutes)
app.use('/api/khuyen-mai',    khuyenMaiRoutes)
app.use('/api/thong-ke',      thongKeRoutes)

// Health check
app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'FruitShop API đang chạy!', env: process.env.NODE_ENV })
)

// ── Error Handling ──
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`\nServer chạy tại http://localhost:${PORT}`)
  console.log(`Môi trường: ${process.env.NODE_ENV}`)
  console.log(`Health check: http://localhost:${PORT}/api/health\n`)
})
