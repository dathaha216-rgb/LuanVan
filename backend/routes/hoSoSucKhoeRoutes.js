import express from 'express'
import { layHoSoCuaToi, capNhatHoSo, xoaHoSo } from '../controllers/hoSoSucKhoeController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.route('/').get(layHoSoCuaToi).put(capNhatHoSo).delete(xoaHoSo)

export default router
