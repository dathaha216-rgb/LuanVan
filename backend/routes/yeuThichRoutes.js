import express from 'express'
import {
  layDanhSachYeuThich, toggleYeuThich, kiemTraYeuThich,
} from '../controllers/yeuThichController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/',                     layDanhSachYeuThich)
router.post('/:ma_SP',              toggleYeuThich)
router.get('/kiem-tra/:ma_SP',      kiemTraYeuThich)

export default router
