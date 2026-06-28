import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import cookieParser from 'cookie-parser'

import connectDB from './config/db.js'
import { notFound, errorHandler } from './middleware/errorMiddleware.js'

// Routes
import authRoutes    from './routes/authRoutes.js'
import productRoutes from './routes/productRoutes.js'
import orderRoutes   from './routes/orderRoutes.js'
import cartRoutes    from './routes/cartRoutes.js'
import aiRoutes      from './routes/aiRoutes.js'

dotenv.config()
console.log("ENV CHECK:", process.env.GEMINI_API_KEY)
console.log("MODEL CHECK:", process.env.GEMINI_MODEL)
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

// ── Routes ──
app.use('/api/auth',       authRoutes)
app.use('/api/san-pham',   productRoutes)
app.use('/api/don-hang',   orderRoutes)
app.use('/api/gio-hang',   cartRoutes)
app.use('/api/ai',         aiRoutes)

// Health check
app.get('/api/health', (req, res) =>
  res.json({ success: true, message: ' FruitShop API đang chạy!', env: process.env.NODE_ENV })
)

// ── Error Handling ──
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`\n Server chạy tại http://localhost:${PORT}`)
  console.log(`Môi trường: ${process.env.NODE_ENV}`)
  console.log(`API docs: http://localhost:${PORT}/api/health\n`)
})
