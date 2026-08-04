import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  BiArrowBack, BiCalendar, BiPackage, BiImage, BiX,
} from 'react-icons/bi'

import { orderService } from '../../services/orderService'
import { thanhToanService } from '../../services/thanhToanService'
import { danhGiaService } from '../../services/danhGiaService'
import ConfirmModal from '../../components/admin/ConfirmModal'
import DonHangDanhGia from '../../components/user/DonHangDanhGia'

const TRANG_THAI = {
  cho_xac_nhan:  { label: 'Chờ xác nhận',   cls: 'order-status--cho'   },
  dang_chuan_bi: { label: 'Đang chuẩn bị',  cls: 'order-status--chuan-bi' },
  dang_giao:     { label: 'Đang giao',      cls: 'order-status--giao'  },
  da_giao:       { label: 'Đã giao',        cls: 'order-status--xong'  },
  giao_that_bai: { label: 'Giao thất bại',  cls: 'order-status--huy'   },
  da_huy:        { label: 'Đã hủy',         cls: 'order-status--huy'   },
}

const TRANG_THAI_THANH_TOAN = {
  chua_thanh_toan: { label: 'Chưa thanh toán', cls: 'order-status--cho'  },
  da_thanh_toan:   { label: 'Đã thanh toán',   cls: 'order-status--xong' },
  hoan_tien:       { label: 'Đã hoàn tiền',    cls: 'order-status--huy'  },
}

const PHUONG_THUC_THANH_TOAN = {
  tien_mat: 'Tiền mặt khi nhận hàng (COD)',
  vnpay:    'VNPay',
  momo:     'Ví Momo',
}

const fmt = (n) => Number(n || 0).toLocaleString('vi-VN') + '₫'
const fmtNgay = (v) => v ? new Date(v).toLocaleDateString('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
}) : ''
const maDonRutGon = (id) => '#' + String(id || '').slice(-6).toUpperCase()

const OrderDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [donHang, setDonHang] = useState(null)
  const [dangTai, setDangTai] = useState(true)
  const [loi, setLoi] = useState('')

  const [dangThanhToanLai, setDangThanhToanLai] = useState(false)
  const [showXacNhanHuy, setShowXacNhanHuy] = useState(false)
  const [dangHuy, setDangHuy] = useState(false)

  // Đánh giá theo từng sản phẩm trong đơn: { [ma_SP]: danhGia }
  const [danhGiaTheoSP, setDanhGiaTheoSP] = useState({})

  const taiDanhGia = (dh) => {
    if (dh?.trang_thai_DH !== 'da_giao') return
    danhGiaService.layTheoDonHang(dh._id)
      .then((res) => {
        const map = {}
        ;(res.data?.data || []).forEach((dg) => { map[dg.ma_SP] = dg })
        setDanhGiaTheoSP(map)
      })
      .catch(() => {})
  }

  const taiChiTiet = () => {
    setDangTai(true)
    setLoi('')
    orderService.chiTiet(id)
      .then((res) => {
        const dh = res.data?.data || null
        setDonHang(dh)
        taiDanhGia(dh)
      })
      .catch((err) => {
        setLoi(err?.response?.data?.message || 'Không tìm thấy đơn hàng hoặc bạn không có quyền xem đơn hàng này')
      })
      .finally(() => setDangTai(false))
  }

  useEffect(() => { taiChiTiet() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const coTheThanhToanLai = (dh) =>
    dh.phuong_thuc_thanh_toan === 'vnpay'
    && dh.trang_thai_thanh_toan === 'chua_thanh_toan'
    && dh.trang_thai_DH !== 'da_huy'

  const coTheHuy = (dh) => dh.trang_thai_DH === 'cho_xac_nhan'

  const thanhToanLai = async () => {
    setDangThanhToanLai(true)
    try {
      const res = await thanhToanService.taoUrlVNPay(donHang._id)
      const paymentUrl = res.data?.data?.paymentUrl
      if (!paymentUrl) throw new Error('Không lấy được URL thanh toán')
      window.location.href = paymentUrl
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không tạo được URL thanh toán, vui lòng thử lại')
      setDangThanhToanLai(false)
    }
  }

  const xacNhanHuy = async () => {
    setDangHuy(true)
    try {
      await orderService.huy(donHang._id)
      toast.success('Đã hủy đơn hàng')
      setShowXacNhanHuy(false)
      taiChiTiet()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Hủy đơn thất bại')
    } finally {
      setDangHuy(false)
    }
  }

  if (dangTai) {
    return <div className="container py-5 text-center text-muted">Đang tải chi tiết đơn hàng...</div>
  }

  if (loi || !donHang) {
    return (
      <div className="container py-5 text-center">
        <BiPackage size={56} color="#ccc" />
        <h5 className="mt-3 mb-2">{loi || 'Không tìm thấy đơn hàng'}</h5>
        <Link to="/don-hang" className="btn-fruit-primary mt-2">Xem đơn hàng của tôi</Link>
      </div>
    )
  }

  const trangThai = TRANG_THAI[donHang.trang_thai_DH] || TRANG_THAI.cho_xac_nhan
  const trangThaiTT = TRANG_THAI_THANH_TOAN[donHang.trang_thai_thanh_toan] || TRANG_THAI_THANH_TOAN.chua_thanh_toan
  const diaChi = donHang.dia_chi_giao_hang || {}
  const diaChiDayDu = [diaChi.dia_chi, diaChi.phuong_xa, diaChi.quan_huyen, diaChi.tinh_thanh]
    .filter(Boolean).join(', ')

  return (
    <div className="container py-4" style={{ maxWidth: 760 }}>
      <button type="button" className="cart-page__continue-link mb-2 border-0 bg-transparent p-0" onClick={() => navigate('/don-hang')}>
        <BiArrowBack /> Quay lại đơn hàng của tôi
      </button>

      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h2 className="mb-1">Đơn hàng {maDonRutGon(donHang._id)}</h2>
          <span className="text-muted d-inline-flex align-items-center gap-1" style={{ fontSize: 13.5 }}>
            <BiCalendar /> Đặt lúc {fmtNgay(donHang.ngay_tao)}
          </span>
        </div>
        <span className={'order-status ' + trangThai.cls} style={{ fontSize: 13 }}>{trangThai.label}</span>
      </div>

      <div className="order-card" style={{ padding: 18 }}>
        {/* Sản phẩm */}
        {donHang.chi_tiet?.map((ct, i) => (
          <div key={i} className="order-detail-item-wrap">
            <div className="order-detail-item">
              <div className="order-detail-item__img">
                {ct.hinh_anh ? <img src={ct.hinh_anh} alt={ct.ten_SP} /> : <BiImage />}
              </div>
              <div className="order-detail-item__info">
                <span className="order-detail-item__name">{ct.ten_SP}</span>
                <span className="text-muted">{fmt(ct.gia)} x {ct.so_luong} {ct.don_vi}</span>
              </div>
              <div className="order-detail-item__total">{fmt(ct.thanh_tien)}</div>
            </div>

            {donHang.trang_thai_DH === 'da_giao' && (
              <DonHangDanhGia
                ct={ct}
                maDH={donHang._id}
                danhGiaCu={danhGiaTheoSP[ct.ma_SP]}
                onDaGui={(dg) => setDanhGiaTheoSP((prev) => ({ ...prev, [ct.ma_SP]: dg }))}
              />
            )}
          </div>
        ))}

        {/* Người nhận / SĐT / Địa chỉ */}
        <div className="order-card__addr">
          <div><strong>Người nhận:</strong> {diaChi.ho_ten || '—'}</div>
          <div><strong>SĐT:</strong> {diaChi.so_dien_thoai || '—'}</div>
          <div><strong>Giao tới:</strong> {diaChiDayDu || '—'}</div>
        </div>

        {donHang.ghi_chu && (
          <div className="order-card__addr">
            <div><strong>Ghi chú:</strong> {donHang.ghi_chu}</div>
          </div>
        )}

        {/* Phương thức + trạng thái thanh toán */}
        <div className="order-card__payment-row">
          <span>
            <strong>Thanh toán:</strong> {PHUONG_THUC_THANH_TOAN[donHang.phuong_thuc_thanh_toan] || donHang.phuong_thuc_thanh_toan}
          </span>
          <span className={'order-status ' + trangThaiTT.cls}>{trangThaiTT.label}</span>
        </div>

        {/* Tổng kết */}
        <div className="order-card__totals">
          <div><span>Tiền hàng</span><span>{fmt(donHang.tong_tien_hang)}</span></div>
          {donHang.so_tien_duoc_giam > 0 && <div><span>Giảm giá</span><span>-{fmt(donHang.so_tien_duoc_giam)}</span></div>}
          <div><span>Phí vận chuyển</span><span>{donHang.phi_giao_hang === 0 ? 'Miễn phí' : fmt(donHang.phi_giao_hang)}</span></div>
          <div className="order-card__totals-final"><span>Tổng cộng</span><span>{fmt(donHang.tong_thanh_toan)}</span></div>
        </div>

        {(coTheThanhToanLai(donHang) || coTheHuy(donHang)) && (
          <div className="d-flex gap-2 mt-3">
            {coTheThanhToanLai(donHang) && (
              <button
                type="button" className="order-card__pay-btn mt-0"
                disabled={dangThanhToanLai}
                onClick={thanhToanLai}
              >
                {dangThanhToanLai ? 'Đang chuyển hướng...' : 'Thanh toán lại'}
              </button>
            )}
            {coTheHuy(donHang) && (
              <button
                type="button" className="order-card__cancel-btn mt-0"
                onClick={() => setShowXacNhanHuy(true)}
              >
                <BiX /> Hủy đơn hàng
              </button>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        show={showXacNhanHuy} onHide={() => setShowXacNhanHuy(false)}
        onConfirm={xacNhanHuy} loading={dangHuy}
        title="Hủy đơn hàng"
        message={`Đơn hàng ${maDonRutGon(donHang._id)} sẽ bị hủy. Bạn có chắc chắn?`}
        confirmLabel="Hủy đơn"
      />
    </div>
  )
}

export default OrderDetailPage
