import express from 'express'
import {
  layTatCaNCC, layNCCTheoId, themNCC, capNhatNCC, capNhatTrangThaiNCC, xoaNCC,
} from '../controllers/nhaCungCapController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect, authorize('quan_ly', 'admin'))

router.route('/').get(layTatCaNCC).post(themNCC)
router.route('/:id').get(layNCCTheoId).put(capNhatNCC).delete(xoaNCC)
router.put('/:id/trang-thai', capNhatTrangThaiNCC)

export default router
