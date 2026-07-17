import express from 'express'
import {
  layTatCaNguoiDung, layNguoiDungTheoId, capNhatTrangThaiND, capNhatVaiTroND, doiMatKhau,
  layDanhSachDiaChi, themDiaChi, capNhatDiaChi, xoaDiaChi, datDiaChiMacDinh,
} from '../controllers/nguoiDungController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

// ── Quản lý tài khoản (Admin) ──
router.get('/',     protect, authorize('quan_ly', 'admin'), layTatCaNguoiDung)
router.get('/:id',  protect, authorize('quan_ly', 'admin'), layNguoiDungTheoId)
router.put('/:id/trang-thai', protect, authorize('admin'), capNhatTrangThaiND)
router.put('/:id/vai-tro',    protect, authorize('admin'), capNhatVaiTroND)

// ── Tài khoản cá nhân (User) ──
router.put('/doi-mat-khau', protect, doiMatKhau)

// ── Địa chỉ giao hàng (User) ──
router.route('/dia-chi')
  .get(protect, layDanhSachDiaChi)
  .post(protect, themDiaChi)

router.route('/dia-chi/:diaChiId')
  .put(protect, capNhatDiaChi)
  .delete(protect, xoaDiaChi)

router.put('/dia-chi/:diaChiId/mac-dinh', protect, datDiaChiMacDinh)

export default router
