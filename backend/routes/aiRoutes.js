import express from 'express'
import { tuVanSucKhoe, layLichSuTuVan } from '../controllers/aiController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)
router.post('/tu-van',      tuVanSucKhoe)
router.get('/lich-su',      layLichSuTuVan)

export default router
