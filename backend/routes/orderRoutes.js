import express from 'express'
import {
  taoDonHang, layDonHangCuaToi, layChiTietDonHang,
  layTatCaDonHang, capNhatTrangThaiDH, huyDonHang,
} from '../controllers/orderController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.route('/')
  .post(protect, taoDonHang)
  .get(protect, authorize('quan_ly', 'admin'), layTatCaDonHang)

router.get('/cua-toi', protect, layDonHangCuaToi)

router.put('/:id/huy', protect, huyDonHang)

router.route('/:id')
  .get(protect, layChiTietDonHang)
  .put(protect, authorize('quan_ly', 'admin'), capNhatTrangThaiDH)

export default router