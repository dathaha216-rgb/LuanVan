import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BiPackage, BiImage, BiReceipt, BiChevronRight } from 'react-icons/bi'

import { orderService } from '../../services/orderService'
import { thanhToanService } from '../../services/thanhToanService'
import ConfirmModal from '../../components/admin/ConfirmModal'

const TAB = [
  { key: 'tat_ca',       label: 'Tất cả' },
  { key: 'cho_xac_nhan', label: 'Chờ xác nhận' },
  { key: 'dang_chuan_bi', label: 'Đang chuẩn bị' },
  { key: 'dang_giao',    label: 'Đang giao' },
  { key: 'da_giao',      label: 'Đã giao' },
  { key: 'giao_that_bai', label: 'Giao thất bại' },
  { key: 'da_huy',       label: 'Đã hủy' },
]

const TRANG_THAI_DH = {
  cho_xac_nhan:   { label: 'Chờ xác nhận',   bien_the: 'warning' },
  dang_chuan_bi:  { label: 'Đang chuẩn bị',  bien_the: 'info' },
  dang_giao:      { label: 'Đang giao',      bien_the: 'primary' },
  da_giao:        { label: 'Đã giao',        bien_the: 'success' },
  giao_that_bai:  { label: 'Giao thất bại',  bien_the: 'neutral' },
  da_huy:         { label: 'Đã hủy',         bien_the: 'danger' },
}

const TRANG_THAI_TT = {
  chua_thanh_toan: { label: 'Chưa thanh toán', bien_the: 'warning' },
  da_thanh_toan:   { label: 'Đã thanh toán',   bien_the: 'success' },
  hoan_tien:       { label: 'Đã hoàn tiền',    bien_the: 'neutral' },
}

const fmt = (n) => Number(n || 0).toLocaleString('vi-VN') + '₫'
const fmtNgay = (d) => d ? new Date(d).toLocaleDateString('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
}) : '—'

const OrderHistory = () => {
  const navigate = useNavigate()
  const [dangTai, setDangTai] = useState(true)
  const [dsDonHang, setDsDonHang] = useState([])
  const [tabDangChon, setTabDangChon] = useState('tat_ca')

  const [dangThanhToanLaiId, setDangThanhToanLaiId] = useState(null)

  const [donCanHuy, setDonCanHuy] = useState(null)
  const [dangHuy, setDangHuy] = useState(false)

  const taiDanhSach = () => {
    setDangTai(true)
    orderService.cuaToi()
      .then((res) => setDsDonHang(res.data?.data || []))
      .catch(() => toast.error('Không tải được danh sách đơn hàng'))
      .finally(() => setDangTai(false))
  }

  useEffect(() => { taiDanhSach() }, [])

  const dsHienThi = tabDangChon === 'tat_ca'
    ? dsDonHang
    : dsDonHang.filter(dh => dh.trang_thai_DH === tabDangChon)

  // ── Thanh toán lại (đơn VNPay chưa thanh toán, chưa hủy) ──
  const thanhToanLai = async (donHang) => {
    setDangThanhToanLaiId(donHang._id)
    try {
      const res = await thanhToanService.taoUrlVNPay(donHang._id)
      const paymentUrl = res.data?.data?.paymentUrl
      if (!paymentUrl) throw new Error('Không lấy được URL thanh toán')
      window.location.href = paymentUrl
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không tạo được URL thanh toán, vui lòng thử lại')
      setDangThanhToanLaiId(null)
    }
  }

  // ── Hủy đơn (chỉ khi đang "Chờ xác nhận") ──
  const xacNhanHuy = async () => {
    if (!donCanHuy) return
    setDangHuy(true)
    try {
      await orderService.huy(donCanHuy._id)
      toast.success('Đã hủy đơn hàng')
      setDonCanHuy(null)
      taiDanhSach()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Hủy đơn hàng thất bại')
    } finally {
      setDangHuy(false)
    }
  }

  const coTheThanhToanLai = (dh) =>
    dh.phuong_thuc_thanh_toan === 'vnpay'
    && dh.trang_thai_thanh_toan === 'chua_thanh_toan'
    && dh.trang_thai_DH !== 'da_huy'

  const coTheHuy = (dh) => dh.trang_thai_DH === 'cho_xac_nhan'

  return (
    <div className="container py-4">
      <div className="section-block__header">
        <h2>Đơn hàng của tôi</h2>
      </div>

      <div className="order-tabs">
        {TAB.map(tab => (
          <button
            key={tab.key}
            type="button"
            className={'order-tabs__btn' + (tabDangChon === tab.key ? ' order-tabs__btn--active' : '')}
            onClick={() => setTabDangChon(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {dangTai && <p className="text-muted text-center py-5">Đang tải đơn hàng...</p>}

      {!dangTai && dsHienThi.length === 0 && (
        <div className="text-center py-5">
          <BiPackage size={56} color="#ccc" />
          <h5 className="mt-3 mb-2">Chưa có đơn hàng nào</h5>
          <p className="text-muted mb-4">
            {tabDangChon === 'tat_ca'
              ? 'Bạn chưa đặt đơn hàng nào. Cùng khám phá các loại trái cây tươi ngon nhé!'
              : 'Không có đơn hàng nào ở trạng thái này.'}
          </p>
          <Link to="/san-pham" className="btn-fruit-primary">Tiếp tục mua sắm</Link>
        </div>
      )}

      {!dangTai && dsHienThi.map(dh => {
        const trangThai = TRANG_THAI_DH[dh.trang_thai_DH] || {}
        const trangThaiTT = TRANG_THAI_TT[dh.trang_thai_thanh_toan] || {}

        return (
          <div
            key={dh._id}
            className="order-card order-card--clickable"
            role="button"
            tabIndex={0}
            onClick={() => navigate(`/don-hang/${dh._id}`)}
            onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/don-hang/${dh._id}`) }}
          >
            <div className="order-card__header">
              <div>
                <div className="order-card__id"><BiReceipt /> Đơn #{dh._id.slice(-6).toUpperCase()}</div>
                <div className="order-card__date">{fmtNgay(dh.ngay_tao)}</div>
              </div>
              <div className="order-card__badges">
                {/* Chỉ hiện trạng thái thanh toán cho VNPay - COD thanh toán khi nhận hàng, không cần gắn nhãn này gây rối */}
                {dh.phuong_thuc_thanh_toan === 'vnpay' && (
                  <span className={`order-status-badge order-status-badge--${trangThaiTT.bien_the}`}>
                    {trangThaiTT.label}
                  </span>
                )}
                <span className={`order-status-badge order-status-badge--${trangThai.bien_the}`}>
                  {trangThai.label}
                </span>
                <BiChevronRight className="order-card__chevron" />
              </div>
            </div>

            <div className="order-card__items">
              {dh.chi_tiet?.map((sp, idx) => (
                <div key={sp.ma_SP || idx} className="order-card__item">
                  <div className="order-card__item-img">
                    {sp.hinh_anh ? <img src={sp.hinh_anh} alt={sp.ten_SP} /> : <BiImage size={18} color="#ccc" />}
                  </div>
                  <div className="order-card__item-info">
                    <span className="order-card__item-name">{sp.ten_SP}</span>
                    <span className="order-card__item-qty">{sp.so_luong} {sp.don_vi} x {fmt(sp.gia)}</span>
                  </div>
                  <span className="order-card__item-price">{fmt(sp.thanh_tien)}</span>
                </div>
              ))}
            </div>

            <div className="order-card__footer">
              <div className="order-card__total">
                Tổng thanh toán:<strong>{fmt(dh.tong_thanh_toan)}</strong>
              </div>
              <div className="order-card__actions">
                {coTheThanhToanLai(dh) && (
                  <button
                    type="button"
                    className="order-card__btn order-card__btn--pay"
                    disabled={dangThanhToanLaiId === dh._id}
                    onClick={(e) => { e.stopPropagation(); thanhToanLai(dh) }}
                  >
                    {dangThanhToanLaiId === dh._id ? 'Đang chuyển hướng...' : 'Thanh toán lại'}
                  </button>
                )}
                {coTheHuy(dh) && (
                  <button
                    type="button"
                    className="order-card__btn order-card__btn--danger"
                    onClick={(e) => { e.stopPropagation(); setDonCanHuy(dh) }}
                  >
                    Hủy đơn
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })}

      <ConfirmModal
        show={!!donCanHuy}
        onHide={() => setDonCanHuy(null)}
        onConfirm={xacNhanHuy}
        loading={dangHuy}
        title="Hủy đơn hàng"
        message={`Bạn có chắc muốn hủy đơn #${donCanHuy?._id?.slice(-6).toUpperCase()}? Hành động này không thể hoàn tác.`}
        confirmLabel="Hủy đơn"
      />
    </div>
  )
}

export default OrderHistory