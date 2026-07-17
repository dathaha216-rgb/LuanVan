import express from 'express'
import {
  dangKy, dangNhap, dangXuat,
  layThongTinCaNhan, capNhatThongTin,
  quenMatKhau, datLaiMatKhau,
} from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import { upload } from '../config/cloudinary.js'

const router = express.Router()

router.post('/dang-ky',    dangKy)
router.post('/dang-nhap',  dangNhap)
router.post('/dang-xuat',  dangXuat)
router.post('/quen-mat-khau',        quenMatKhau)
router.put('/dat-lai-mat-khau/:token', datLaiMatKhau)

router.route('/thong-tin-ca-nhan')
  .get(protect, layThongTinCaNhan)
  .put(protect, upload.single('anh_dai_dien'), capNhatThongTin)

export default router
