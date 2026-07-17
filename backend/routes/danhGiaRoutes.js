import express from 'express'
import {
  layDanhGiaTheoSP, themDanhGia, xoaDanhGiaCuaToi,
  layTatCaDanhGia, anHienDanhGia,
} from '../controllers/danhGiaController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public
router.get('/san-pham/:ma_SP', layDanhGiaTheoSP)

// User
router.post('/',       protect, themDanhGia)
router.delete('/:id',  protect, xoaDanhGiaCuaToi)

// Admin
router.get('/',              protect, authorize('quan_ly', 'admin'), layTatCaDanhGia)
router.put('/:id/an-hien',   protect, authorize('quan_ly', 'admin'), anHienDanhGia)

export default router
