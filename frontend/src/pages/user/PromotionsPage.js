import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { BiCopy, BiCheck, BiGift, BiCalendar, BiTag } from 'react-icons/bi'

import { khuyenMaiService } from '../../services/khuyenMaiService'

const dinhDangTien = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ'

// Trước đây hàm này chỉ xử lý 'phan_tram' và mặc định còn lại là 'tien_mat',
// quên mất loại 'freeship' -> vì freeship luôn có gia_tri_giam = 0 (không
// dùng field này, xem models/KhuyenMai.js) nên hiển thị nhầm thành "Giảm 0đ".
const dinhDangGiaTri = (km) => {
  if (km.loai_giam === 'freeship') return 'Miễn phí vận chuyển'
  if (km.loai_giam === 'phan_tram') return `Giảm ${km.gia_tri_giam}%`
  return `Giảm ${dinhDangTien(km.gia_tri_giam)}`
}

const dinhDangHSD = (v) => {
  if (!v) return ''
  return new Date(v).toLocaleDateString('vi-VN')
}

const PromoCard = ({ km }) => {
  const [daSaoChep, setDaSaoChep] = useState(false)

  const luotConLai = Math.max(0, (km.gioi_han_luot_dung || 0) - (km.da_su_dung || 0))
  const phanTramDaDung = km.gioi_han_luot_dung
    ? Math.min(100, Math.round(((km.da_su_dung || 0) / km.gioi_han_luot_dung) * 100))
    : 0
  const sapHetLuot = phanTramDaDung >= 80

  const saoChepMa = async () => {
    try {
      await navigator.clipboard.writeText(km.ma_giam_gia)
      setDaSaoChep(true)
      toast.success(`Đã sao chép mã ${km.ma_giam_gia}`)
      setTimeout(() => setDaSaoChep(false), 2000)
    } catch {
      toast.error('Không thể sao chép, vui lòng thử lại')
    }
  }

  return (
    <div className="promo-card">
      <div className="promo-card__main">
        <div className="promo-card__icon"><BiGift /></div>
        <div className="promo-card__info">
          <div className="promo-card__value">{dinhDangGiaTri(km)}</div>
          <div className="promo-card__name">{km.ten_KM}</div>
          {km.mo_ta && <p className="promo-card__desc">{km.mo_ta}</p>}

          <div className="promo-card__meta">
            {/* Trước đây chỉ hiện "Tối đa" cho loại phan_tram, nên mã freeship
                dù admin đã điền "Miễn tối đa" vẫn không hiển thị gì cho khách
                thấy số tiền được miễn. */}
            {km.loai_giam === 'freeship' && (
              <span>
                <BiTag /> {km.giam_toi_da > 0 ? `Miễn tối đa ${dinhDangTien(km.giam_toi_da)}` : 'Miễn toàn bộ phí ship'}
              </span>
            )}
            {km.loai_giam === 'phan_tram' && km.giam_toi_da > 0 && (
              <span><BiTag /> Tối đa {dinhDangTien(km.giam_toi_da)}</span>
            )}
            {km.don_hang_toi_thieu > 0 && (
              <span><BiTag /> Đơn từ {dinhDangTien(km.don_hang_toi_thieu)}</span>
            )}
            <span><BiCalendar /> HSD {dinhDangHSD(km.ngay_ket_thuc)}</span>
          </div>

          {km.gioi_han_luot_dung > 0 && (
            <div className="promo-card__progress">
              <div className="promo-card__progress-bar">
                <div
                  className={'promo-card__progress-fill' + (sapHetLuot ? ' promo-card__progress-fill--low' : '')}
                  style={{ width: `${phanTramDaDung}%` }}
                />
              </div>
              <span className={sapHetLuot ? 'text-danger' : 'text-muted'}>
                {sapHetLuot ? `Sắp hết lượt · còn ${luotConLai}` : `Còn ${luotConLai} lượt`}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="promo-card__code-wrap">
        <div className="promo-card__code">{km.ma_giam_gia}</div>
        <button type="button" className="promo-card__copy-btn" onClick={saoChepMa}>
          {daSaoChep ? <BiCheck /> : <BiCopy />}
          {daSaoChep ? 'Đã chép' : 'Sao chép'}
        </button>
      </div>
    </div>
  )
}

const PromotionsPage = () => {
  const [danhSach, setDanhSach] = useState([])
  const [dangTai, setDangTai] = useState(true)

  useEffect(() => {
    khuyenMaiService.layDangHoatDong()
      .then((res) => setDanhSach(res.data?.data || []))
      .catch(() => setDanhSach([]))
      .finally(() => setDangTai(false))
  }, [])

  return (
    <div className="container py-4">
      <div className="section-block__header">
        <div>
          <h2>Khuyến mãi đang diễn ra</h2>
          <p className="text-muted mb-0">
            {dangTai ? 'Đang tải...' : `${danhSach.length} mã giảm giá đang áp dụng được`}
          </p>
        </div>
      </div>

      {dangTai && (
        <p className="text-muted text-center py-5">Đang tải danh sách khuyến mãi...</p>
      )}

      {!dangTai && danhSach.length === 0 && (
        <div className="text-center py-5">
          <BiGift size={48} color="var(--color-primary)" />
          <h5 className="mt-3 mb-2">Hiện chưa có khuyến mãi nào</h5>
          <p className="text-muted mb-0">
            Quay lại sau nhé, FruitShop thường xuyên có ưu đãi mới dành cho bạn.
          </p>
        </div>
      )}

      {!dangTai && danhSach.length > 0 && (
        <div className="promo-grid">
          {danhSach.map((km) => <PromoCard key={km._id} km={km} />)}
        </div>
      )}
    </div>
  )
}

export default PromotionsPage
