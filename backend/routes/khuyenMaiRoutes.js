import express from 'express'
import {
  apDungMaGiam, layTatCaKM, themKM, capNhatKM, xoaKM,
} from '../controllers/khuyenMaiController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

// User: kiểm tra mã giảm giá
router.post('/ap-dung', protect, apDungMaGiam)

// Admin
router.route('/')
  .get(protect, authorize('quan_ly', 'admin'), layTatCaKM)
  .post(protect, authorize('quan_ly', 'admin'), themKM)

router.route('/:id')
  .put(protect, authorize('quan_ly', 'admin'), capNhatKM)
  .delete(protect, authorize('quan_ly', 'admin'), xoaKM)

export default router
