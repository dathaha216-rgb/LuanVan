import express from 'express'
import {
  layTatCaDanhMuc, layTatCaDanhMucKhongPhanTrang,
  layDanhMucTheoId, themDanhMuc, capNhatDanhMuc, xoaDanhMuc,
} from '../controllers/danhMucController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { upload } from '../config/upload.js'

const router = express.Router()


router.get('/tat-ca', layTatCaDanhMucKhongPhanTrang)  

router.get('/',    layTatCaDanhMuc)   
router.get('/:id', layDanhMucTheoId)

router.post('/',    protect, authorize('quan_ly', 'admin'), upload.single('hinh_anh'), themDanhMuc)
router.put('/:id',  protect, authorize('quan_ly', 'admin'), upload.single('hinh_anh'), capNhatDanhMuc)
router.delete('/:id', protect, authorize('quan_ly', 'admin'), xoaDanhMuc)

export default router