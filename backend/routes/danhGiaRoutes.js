import express from 'express'
import {
  layDanhGiaTheoSP, layDanhGiaTheoDonHang, themDanhGia, xoaDanhGiaCuaToi,
  layTatCaDanhGia, anHienDanhGia, xoaDanhGiaAdmin,
} from '../controllers/danhGiaController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { upload } from '../config/upload.js'

const router = express.Router()


router.get('/san-pham/:ma_SP', layDanhGiaTheoSP)
router.get('/don-hang/:ma_DH', protect, layDanhGiaTheoDonHang)


router.post('/',       protect, upload.array('hinh_anh', 5), themDanhGia)
router.delete('/:id',  protect, xoaDanhGiaCuaToi)


router.get('/',              protect, authorize('quan_ly', 'admin'), layTatCaDanhGia)
router.put('/:id/an-hien',   protect, authorize('quan_ly', 'admin'), anHienDanhGia)
router.delete('/quan-tri/:id', protect, authorize('quan_ly', 'admin'), xoaDanhGiaAdmin)

export default router
