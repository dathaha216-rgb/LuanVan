import express from 'express'
import {
  thongKeTongQuan,
  thongKeDoanhThu,
  topSanPhamBanChay,
  thongKeDonHangTheoTrangThai,
  thongKeNhapKho,
} from '../controllers/thongKeController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect, authorize('quan_ly', 'admin'))

router.get('/tong-quan',          thongKeTongQuan)
router.get('/doanh-thu',          thongKeDoanhThu)
router.get('/san-pham-ban-chay',  topSanPhamBanChay)
router.get('/don-hang-trang-thai', thongKeDonHangTheoTrangThai)
router.get('/nhap-kho',           thongKeNhapKho)

export default router
