import express from 'express'
import {
  layTatCaPhieuNhap, layChiTietPhieuNhap, taoPhieuNhap, layTonKho,
} from '../controllers/phieuNhapController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect, authorize('quan_ly', 'admin'))

router.get('/ton-kho',  layTonKho)
router.route('/').get(layTatCaPhieuNhap).post(taoPhieuNhap)
router.get('/:id',      layChiTietPhieuNhap)

export default router
