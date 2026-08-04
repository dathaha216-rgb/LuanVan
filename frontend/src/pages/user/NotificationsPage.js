import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  BiBell, BiPackage, BiGift, BiInfoCircle, BiBulb, BiX, BiCheckDouble,
} from 'react-icons/bi'

import thongBaoService from '../../services/thongBaoService'
import { thoiGianTuongDoi } from '../../utils/text'

const CAU_HINH_LOAI = {
  don_hang:   { icon: BiPackage,     mau: '#2e7d32' },
  khuyen_mai: { icon: BiGift,        mau: '#ff6f00' },
  ai_tu_van:  { icon: BiBulb,        mau: '#f57f17' },
  he_thong:   { icon: BiInfoCircle,  mau: '#757575' },
}

const NotificationsPage = () => {
  const navigate = useNavigate()
  const [danhSach, setDanhSach] = useState([])
  const [chuaDoc, setChuaDoc] = useState(0)
  const [dangTai, setDangTai] = useState(true)

  const taiDanhSach = async () => {
    try {
      setDangTai(true)
      const res = await thongBaoService.layDanhSach()
      setDanhSach(res.data?.data || [])
      setChuaDoc(res.data?.chua_doc || 0)
    } catch {
      toast.error('Không thể tải thông báo, vui lòng thử lại')
    } finally {
      setDangTai(false)
    }
  }

  useEffect(() => { taiDanhSach() }, [])

  const xuLyBamThongBao = async (tb) => {
    if (!tb.da_doc) {
      setDanhSach(ds => ds.map(x => (x._id === tb._id ? { ...x, da_doc: true } : x)))
      setChuaDoc(n => Math.max(0, n - 1))
      thongBaoService.danhDauDaDoc(tb._id).catch(() => {})
    }
    if (tb.lien_ket) navigate(tb.lien_ket)
  }

  const xuLyDanhDauTatCa = async () => {
    if (chuaDoc === 0) return
    const truocDo = danhSach
    setDanhSach(ds => ds.map(x => ({ ...x, da_doc: true })))
    setChuaDoc(0)
    try {
      await thongBaoService.docTatCa()
      toast.success('Đã đánh dấu tất cả là đã đọc')
    } catch {
      setDanhSach(truocDo)
      toast.error('Không thể đánh dấu đã đọc, vui lòng thử lại')
    }
  }

  const xuLyXoa = async (e, tb) => {
    e.stopPropagation()
    const truocDo = danhSach
    setDanhSach(ds => ds.filter(x => x._id !== tb._id))
    if (!tb.da_doc) setChuaDoc(n => Math.max(0, n - 1))
    try {
      await thongBaoService.xoa(tb._id)
    } catch {
      setDanhSach(truocDo)
      if (!tb.da_doc) setChuaDoc(n => n + 1)
      toast.error('Không thể xóa thông báo, vui lòng thử lại')
    }
  }

  return (
    <div className="notif-page">
      <div className="notif-page__header">
        <h3>Thông báo {chuaDoc > 0 && <span className="text-primary">({chuaDoc} chưa đọc)</span>}</h3>
        {chuaDoc > 0 && (
          <button type="button" className="notif-dropdown__doc-tat-ca" onClick={xuLyDanhDauTatCa}>
            <BiCheckDouble /> Đánh dấu tất cả đã đọc
          </button>
        )}
      </div>

      <div className="notif-page__list">
        {dangTai && <div className="notif-dropdown__empty">Đang tải...</div>}

        {!dangTai && danhSach.length === 0 && (
          <div className="notif-dropdown__empty">
            <BiBell size={32} />
            <p>Bạn chưa có thông báo nào</p>
          </div>
        )}

        {danhSach.map(tb => {
          const cauHinh = CAU_HINH_LOAI[tb.loai] || CAU_HINH_LOAI.he_thong
          const Icon = cauHinh.icon
          return (
            <div
              key={tb._id}
              className={`notif-item ${tb.da_doc ? '' : 'notif-item--chua-doc'}`}
              onClick={() => xuLyBamThongBao(tb)}
              role="button"
              tabIndex={0}
            >
              <div className="notif-item__icon" style={{ color: cauHinh.mau, background: `${cauHinh.mau}1a` }}>
                <Icon />
              </div>
              <div className="notif-item__body">
                <div className="notif-item__title">{tb.tieu_de}</div>
                <div className="notif-item__content">{tb.noi_dung}</div>
                <div className="notif-item__time">{thoiGianTuongDoi(tb.ngay_tao)}</div>
              </div>
              {!tb.da_doc && <span className="notif-item__dot" />}
              <button
                type="button"
                className="notif-item__xoa"
                aria-label="Xóa thông báo"
                onClick={(e) => xuLyXoa(e, tb)}
              >
                <BiX />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default NotificationsPage
