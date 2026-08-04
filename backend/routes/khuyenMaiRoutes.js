import express from 'express'
import {
  apDungMaGiam, layKhuyenMaiDangHoatDong, layTatCaKM, themKM, capNhatKM, xoaKM,
} from '../controllers/khuyenMaiController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()


router.get('/dang-hoat-dong', layKhuyenMaiDangHoatDong)


router.post('/ap-dung', protect, apDungMaGiam)


router.route('/')
  .get(protect, authorize('quan_ly', 'admin'), layTatCaKM)
  .post(protect, authorize('quan_ly', 'admin'), themKM)

router.route('/:id')
  .put(protect, authorize('quan_ly', 'admin'), capNhatKM)
  .delete(protect, authorize('quan_ly', 'admin'), xoaKM)

export default router
