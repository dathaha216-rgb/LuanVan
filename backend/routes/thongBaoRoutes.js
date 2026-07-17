import express from 'express'
import {
  layThongBaoCuaToi, danhDauDaDoc, docTatCa, xoaThongBao,
} from '../controllers/thongBaoController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/',                   layThongBaoCuaToi)
router.put('/doc-tat-ca',         docTatCa)
router.put('/:id/doc',            danhDauDaDoc)
router.delete('/:id',             xoaThongBao)

export default router
