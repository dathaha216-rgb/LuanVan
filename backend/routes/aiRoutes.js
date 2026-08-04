import express from 'express'
import {
  tuVanSucKhoe,
  layLichSuTuVan,
  layChiTietPhien,
  xoaCuocTroChuyen,
  xoaTatCaLichSu,
  layTatCaLichSuTuVan,
  layChiTietPhienAdmin,
  xoaCuocTroChuyenAdmin,
} from '../controllers/aiController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.post('/tu-van',                    tuVanSucKhoe)
router.get('/lich-su',                    layLichSuTuVan)        
router.delete('/lich-su',                 xoaTatCaLichSu)       
router.get('/lich-su/phien/:ma_phien',    layChiTietPhien)     
router.delete('/lich-su/phien/:ma_phien', xoaCuocTroChuyen)  


router.get('/quan-tri/lich-su',
  authorize('quan_ly', 'admin'), layTatCaLichSuTuVan)           
router.get('/quan-tri/lich-su/phien/:ma_phien',
  authorize('quan_ly', 'admin'), layChiTietPhienAdmin)         
router.delete('/quan-tri/lich-su/phien/:ma_phien',
  authorize('quan_ly', 'admin'), xoaCuocTroChuyenAdmin)         

export default router