import express from 'express'
import { taoUrlVNPay, xuLyReturnVNPay, xuLyIpnVNPay } from '../controllers/thanhToanController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()


router.post('/vnpay/tao-url', protect, taoUrlVNPay)


router.get('/vnpay/return', xuLyReturnVNPay)
router.get('/vnpay/ipn',    xuLyIpnVNPay)

export default router