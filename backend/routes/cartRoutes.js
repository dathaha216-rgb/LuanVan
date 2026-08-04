import express from 'express'
import {
  layGioHang, themVaoGioHang,
  capNhatSoLuong, xoaKhoiGioHang, xoaGioHang,
} from '../controllers/cartController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect) 

router.route('/')
  .get(layGioHang)
  .post(themVaoGioHang)
  .delete(xoaGioHang)

router.route('/:productId')
  .put(capNhatSoLuong)
  .delete(xoaKhoiGioHang)

export default router
