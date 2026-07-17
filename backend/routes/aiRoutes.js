import express from 'express'
import {
  tuVanSucKhoe,
  layLichSuTuVan,
  xoaLichSuTuVan,
  xoaTatCaLichSu,
  layTatCaLichSuTuVan,
  xoaLichSuTuVanAdmin,
} from '../controllers/aiController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.post('/tu-van',        tuVanSucKhoe)
router.get('/lich-su',        layLichSuTuVan)
router.delete('/lich-su',     xoaTatCaLichSu)   // xóa tất cả
router.delete('/lich-su/:id', xoaLichSuTuVan)   // xóa 1

// ── Quản lý AI tư vấn (Admin) ──
router.get('/quan-tri/lich-su',     authorize('quan_ly', 'admin'), layTatCaLichSuTuVan)
router.delete('/quan-tri/lich-su/:id', authorize('quan_ly', 'admin'), xoaLichSuTuVanAdmin)

export default router
