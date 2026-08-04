import express from 'express'
import {
  layDanhSachSP, layTatCaSPAdmin, laySPTheoSlug, laySPNoiBat,
  themSP, capNhatSP, xoaSP,
} from '../controllers/productController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { upload } from '../config/upload.js'

const router = express.Router()


router.get('/',         layDanhSachSP)
router.get('/noi-bat',  laySPNoiBat)


router.get('/admin/tat-ca', protect, authorize('quan_ly', 'admin'), layTatCaSPAdmin)

router.get('/:slug',    laySPTheoSlug)


router.post('/',    protect, authorize('quan_ly', 'admin'), upload.array('hinh_anh', 5), themSP)
router.put('/:id',  protect, authorize('quan_ly', 'admin'), upload.array('hinh_anh', 5), capNhatSP)
router.delete('/:id', protect, authorize('quan_ly', 'admin'), xoaSP)

export default router