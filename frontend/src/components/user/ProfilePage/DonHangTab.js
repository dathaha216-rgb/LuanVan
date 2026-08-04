import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  BiPackage, BiChevronDown, BiChevronUp, BiChevronRight, BiCalendar, BiX, BiSearch,
} from 'react-icons/bi'

import { orderService } from '../../../services/orderService'
import { thanhToanService } from '../../../services/thanhToanService'
import ConfirmModal from '../../admin/ConfirmModal'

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
const fmtNgay = (v) => v ? new Date(v).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''

const DonHangTab = () => {
  const [danhSach, setDanhSach] = useState([])
  const [dangTai, setDangTai] = useState(true)
  const [moRong, setMoRong] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')

  const [donChoHuy, setDonChoHuy] = useState(null)
  const [dangHuy, setDangHuy] = useState(false)
  const [dangThanhToanLaiId, setDangThanhToanLaiId] = useState(null)

  const taiDanhSach = () => {
    setDangTai(true)
    orderService.cuaToi()
      .then((res) => setDanhSach(res.data?.data || []))
      .catch(() => toast.error('Không tải được danh sách đơn hàng'))
      .finally(() => setDangTai(false))
  }

  useEffect(() => { taiDanhSach() }, [])

  const coTheThanhToanLai = (dh) =>
    dh.phuong_thuc_thanh_toan === 'vnpay'
    && dh.trang_thai_thanh_toan === 'chua_thanh_toan'
    && dh.trang_thai_DH !== 'da_huy'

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

  const xacNhanHuy = async () => {
    if (!donChoHuy) return
    setDangHuy(true)
    try {
      await orderService.huy(donChoHuy._id)
      toast.success('Đã hủy đơn hàng')
      setDonChoHuy(null)
      taiDanhSach()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Hủy đơn thất bại')
    } finally {
      setDangHuy(false)
    }
  }

  if (dangTai) return <p className="text-muted">Đang tải...</p>

  if (danhSach.length === 0) {
    return (
      <div className="profile-empty">
        <BiPackage />
        <p className="mb-3">Bạn chưa có đơn hàng nào.</p>
        <Link to="/san-pham" className="btn-fruit-outline">Mua sắm ngay</Link>
      </div>
    )
  }


  const tuKhoaSach = tuKhoa.trim().toLowerCase().replace(/^#/, '')
  const danhSachHienThi = tuKhoaSach
    ? danhSach.filter((dh) => {
        const maDon = dh._id.slice(-6).toLowerCase()
        const coTenSP = dh.chi_tiet?.some((ct) => ct.ten_SP?.toLowerCase().includes(tuKhoaSach))
        return maDon.includes(tuKhoaSach) || coTenSP
      })
    : danhSach

  return (
    <div>
      <p className="text-muted mb-3">Theo dõi trạng thái các đơn hàng bạn đã đặt.</p>

      <div className="donhang-search mb-3">
        <BiSearch />
        <input
          type="text"
          placeholder="Tìm theo mã đơn hoặc tên sản phẩm..."
          value={tuKhoa}
          onChange={(e) => setTuKhoa(e.target.value)}
        />
        {tuKhoa && (
          <button type="button" onClick={() => setTuKhoa('')} aria-label="Xóa tìm kiếm">
            <BiX />
          </button>
        )}
      </div>

      {danhSachHienThi.length === 0 ? (
        <p className="text-muted text-center py-4">Không tìm thấy đơn hàng nào khớp với "{tuKhoa}".</p>
      ) : (
      <div className="d-flex flex-column gap-2">
        {danhSachHienThi.map((dh) => {
          const trangThai = TRANG_THAI[dh.trang_thai_DH] || TRANG_THAI.cho_xac_nhan
          const trangThaiTT = TRANG_THAI_THANH_TOAN[dh.trang_thai_thanh_toan] || TRANG_THAI_THANH_TOAN.chua_thanh_toan
          const dangMo = moRong === dh._id
          const soLuongMon = dh.chi_tiet?.length || 0
          const diaChi = dh.dia_chi_giao_hang || {}
          const diaChiDayDu = [diaChi.dia_chi, diaChi.phuong_xa, diaChi.quan_huyen, diaChi.tinh_thanh]
            .filter(Boolean).join(', ')

          return (
            <div key={dh._id} className="order-card">
              <button
                type="button"
                className="order-card__head"
                onClick={() => setMoRong(dangMo ? null : dh._id)}
              >
                <div className="order-card__head-left">
                  <span className="order-card__code">#{dh._id.slice(-6).toUpperCase()}</span>
                  <span className="order-card__date"><BiCalendar /> {fmtNgay(dh.ngay_tao)}</span>
                </div>
                <div className="order-card__head-right">
                  <span className={'order-status ' + trangThai.cls}>{trangThai.label}</span>
                  <span className="order-card__total">{fmt(dh.tong_thanh_toan)}</span>
                  {dangMo ? <BiChevronUp /> : <BiChevronDown />}
                </div>
              </button>

              <div className="order-card__summary-row">
                <div className="order-card__summary">
                  {soLuongMon} sản phẩm <span > </span>
                  {dh.chi_tiet?.slice(0, 2).map((ct) => ct.ten_SP).join(', ')}
                  {soLuongMon > 2 && `, +${soLuongMon - 2} sản phẩm khác`}
                </div>

                <Link
                  to={`/don-hang/${dh._id}`}
                  className="order-card__detail-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  {dh.trang_thai_DH === 'da_giao' ? 'Chi tiết & đánh giá' : 'Xem chi tiết'} <BiChevronRight />
                </Link>
              </div>

              {dangMo && (
                <div className="order-card__detail">
                  {dh.chi_tiet?.map((ct, i) => (
                    <div key={i} className="order-detail-item">
                      <div className="order-detail-item__img">
                        {ct.hinh_anh ? <img src={ct.hinh_anh} alt={ct.ten_SP} /> : <BiPackage />}
                      </div>
                      <div className="order-detail-item__info">
                        <span className="order-detail-item__name">{ct.ten_SP}</span>
                        <span className="text-muted">{fmt(ct.gia)} x {ct.so_luong} {ct.don_vi}</span>
                      </div>
                      <div className="order-detail-item__total">{fmt(ct.thanh_tien)}</div>
                    </div>
                  ))}

                  {/* Người nhận / SĐT / Địa chỉ tách riêng từng dòng thay vì gộp
                      chung 1 dòng "Giao tới: tên - sđt, địa chỉ..." như trước. */}
                  <div className="order-card__addr">
                    <div><strong>Người nhận:</strong> {diaChi.ho_ten || '—'}</div>
                    <div><strong>SĐT:</strong> {diaChi.so_dien_thoai || '—'}</div>
                    <div><strong>Giao tới:</strong> {diaChiDayDu || '—'}</div>
                  </div>

                  {/* Phương thức + trạng thái thanh toán của đơn */}
                  <div className="order-card__payment-row">
                    <span>
                      <strong>Thanh toán:</strong> {PHUONG_THUC_THANH_TOAN[dh.phuong_thuc_thanh_toan] || dh.phuong_thuc_thanh_toan}
                    </span>
                    <span className={'order-status ' + trangThaiTT.cls}>{trangThaiTT.label}</span>
                  </div>

                  <div className="order-card__totals">
                    <div><span>Tiền hàng</span><span>{fmt(dh.tong_tien_hang)}</span></div>
                    {dh.so_tien_duoc_giam > 0 && <div><span>Giảm giá</span><span>-{fmt(dh.so_tien_duoc_giam)}</span></div>}
                    <div><span>Phí vận chuyển</span><span>{dh.phi_giao_hang === 0 ? 'Miễn phí' : fmt(dh.phi_giao_hang)}</span></div>
                    <div className="order-card__totals-final"><span>Tổng cộng</span><span>{fmt(dh.tong_thanh_toan)}</span></div>
                  </div>

                  {(coTheThanhToanLai(dh) || dh.trang_thai_DH === 'cho_xac_nhan') && (
                    <div className="d-flex gap-2 mt-3">
                      {coTheThanhToanLai(dh) && (
                        <button
                          type="button" className="order-card__pay-btn mt-0"
                          disabled={dangThanhToanLaiId === dh._id}
                          onClick={(e) => { e.stopPropagation(); thanhToanLai(dh) }}
                        >
                          {dangThanhToanLaiId === dh._id ? 'Đang chuyển hướng...' : 'Thanh toán lại'}
                        </button>
                      )}
                      {dh.trang_thai_DH === 'cho_xac_nhan' && (
                        <button
                          type="button" className="order-card__cancel-btn mt-0"
                          onClick={(e) => { e.stopPropagation(); setDonChoHuy(dh) }}
                        >
                          <BiX /> Hủy đơn hàng
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
      )}

      <ConfirmModal
        show={!!donChoHuy} onHide={() => setDonChoHuy(null)}
        onConfirm={xacNhanHuy} loading={dangHuy}
        title="Hủy đơn hàng"
        message={`Đơn hàng #${donChoHuy?._id?.slice(-6).toUpperCase()} sẽ bị hủy. Bạn có chắc chắn?`}
        confirmLabel="Hủy đơn"
      />
    </div>
  )
}

export default DonHangTab