import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  BiCheckCircle, BiPlus, BiGift, BiX, BiMoney, BiCreditCard,
  BiWallet, BiArrowBack, BiLoaderAlt, BiImage, BiEdit, BiTrash,
} from 'react-icons/bi'

import useCartStore from '../../store/cartStore'
import { layGioHangAPI, taoDonHangAPI } from '../../services/api'
import { nguoiDungService } from '../../services/nguoiDungService'
import { khuyenMaiService } from '../../services/khuyenMaiService'
import { thanhToanService } from '../../services/thanhToanService'
import DiaChiFormModal from '../../components/user/DiaChiFormModal'
import ConfirmModal from '../../components/admin/ConfirmModal'

const anhSP = (sp) => {
  if (!sp?.hinh_anh?.length) return null
  const a = sp.hinh_anh[0]
  return typeof a === 'string' ? a : a?.url
}

const NGUONG_MIEN_PHI_SHIP = 500000
const PHI_SHIP_MAC_DINH = 30000

const PHUONG_THUC = [
  { key: 'tien_mat', label: 'Tiền mặt khi nhận hàng', mota: 'Thanh toán bằng tiền mặt cho shipper (COD)', icon: BiMoney },
  { key: 'vnpay',    label: 'VNPay',                   mota: 'Thanh toán qua thẻ ATM/Visa/Master qua VNPay', icon: BiCreditCard },
  { key: 'momo',     label: 'Ví Momo',                  mota: 'Sắp ra mắt', icon: BiWallet, chuaKhaDung: true },
]

const diaChiDayDu = (dc) =>
  [dc.dia_chi, dc.phuong_xa, dc.quan_huyen, dc.tinh_thanh].filter(Boolean).join(', ')

const CheckoutPage = () => {
  const navigate = useNavigate()
  const location = useLocation()

  // Danh sách mã sản phẩm được chọn từ trang Giỏ hàng (tích chọn 1 phần) hoặc
  // từ "Mua ngay" ở trang chi tiết sản phẩm (chỉ đúng 1 sản phẩm). Nếu không
  // có (vd. vào thẳng URL /dat-hang, hoặc load lại trang làm mất state) thì
  // coi như thanh toán TOÀN BỘ giỏ hàng - giữ hành vi mặc định an toàn.
  const maSPDaChonTuTruoc = location.state?.maSPDaChon || null

  const { items, setCart, clearCart } = useCartStore()

  const [dangTai, setDangTai] = useState(true)
  const [diaChiList, setDiaChiList] = useState([])
  const [diaChiChonId, setDiaChiChonId] = useState(null)
  const [showFormDiaChi, setShowFormDiaChi] = useState(false)
  const [diaChiDangSua, setDiaChiDangSua] = useState(null)
  const [diaChiCanXoa, setDiaChiCanXoa] = useState(null)
  const [dangXoaDiaChi, setDangXoaDiaChi] = useState(false)

  const [phuongThucTT, setPhuongThucTT] = useState('tien_mat')
  const [ghiChu, setGhiChu] = useState('')

  const [maNhap, setMaNhap] = useState('')
  const [dangApMa, setDangApMa] = useState(false)
  const [khuyenMai, setKhuyenMai] = useState(null) // { ma_KM, ten_KM, so_tien_giam_don_hang, so_tien_giam_van_chuyen }

  const [dangDatHang, setDangDatHang] = useState(false)

  useEffect(() => {
    taiDuLieu()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const taiDuLieu = async () => {
    setDangTai(true)
    try {
      const resGio = await layGioHangAPI()
      setCart(resGio.data?.data || {})
    } catch {
      toast.error('Không tải được giỏ hàng')
    }

    try {
      const resDiaChi = await nguoiDungService.layDiaChi()
      const ds = resDiaChi.data?.data || []
      setDiaChiList(ds)
      const macDinh = ds.find(dc => dc.la_mac_dinh) || ds[0]
      if (macDinh) setDiaChiChonId(macDinh._id)
      else setShowFormDiaChi(true)
    } catch (err) {
      // Không coi lỗi API là "chưa có địa chỉ nào" - báo lỗi rõ ràng thay vì
      // âm thầm mở form thêm địa chỉ mới (từng khiến địa chỉ đã lưu "biến mất" khi có lỗi).
      toast.error(err.response?.data?.message || 'Không tải được danh sách địa chỉ, vui lòng tải lại trang')
    }

    setDangTai(false)
  }

  const capNhatSauKhiLuu = (dsMoi) => {
    setDiaChiList(dsMoi)
    // Đang sửa 1 địa chỉ đã tồn tại và nó vẫn còn trong danh sách -> giữ
    // nguyên lựa chọn hiện tại, không nhảy chọn lại địa chỉ khác.
    if (diaChiDangSua && dsMoi.some(dc => dc._id === diaChiChonId)) return
    const macDinh = dsMoi.find(dc => dc.la_mac_dinh)
    setDiaChiChonId(macDinh?._id || dsMoi[dsMoi.length - 1]?._id || null)
  }

  const moFormThem = () => {
    setDiaChiDangSua(null)
    setShowFormDiaChi(true)
  }

  const moFormSua = (e, dc) => {
    e.preventDefault()
    e.stopPropagation()
    setDiaChiDangSua(dc)
    setShowFormDiaChi(true)
  }

  const xacNhanXoaDiaChi = (e, dc) => {
    e.preventDefault()
    e.stopPropagation()
    setDiaChiCanXoa(dc)
  }

  const xoaDiaChi = async () => {
    if (!diaChiCanXoa) return
    setDangXoaDiaChi(true)
    try {
      const res = await nguoiDungService.xoaDiaChi(diaChiCanXoa._id)
      toast.success('Đã xóa địa chỉ')
      const dsMoi = res.data?.data || []
      setDiaChiList(dsMoi)
      if (diaChiChonId === diaChiCanXoa._id) {
        const macDinh = dsMoi.find(dc => dc.la_mac_dinh) || dsMoi[0]
        setDiaChiChonId(macDinh?._id || null)
        if (dsMoi.length === 0) setShowFormDiaChi(true)
      }
      setDiaChiCanXoa(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xóa địa chỉ thất bại')
    } finally {
      setDangXoaDiaChi(false)
    }
  }

  // Chỉ những dòng ĐANG ĐƯỢC CHỌN mới được tính vào đơn hàng lần này - nếu bỏ
  // qua maSPDaChonTuTruoc thì trang sẽ luôn lấy nguyên cả giỏ hàng, khiến
  // "Mua ngay" 1 sản phẩm lại thanh toán luôn mọi thứ đang có sẵn trong giỏ.
  const dsSanPhamDatHang = maSPDaChonTuTruoc
    ? items.filter(i => maSPDaChonTuTruoc.includes(i.ma_SP?._id))
    : items

  const tongTienHang = dsSanPhamDatHang.reduce((acc, i) => acc + i.thanh_tien, 0)

  // Phí ship GỐC (trước khi áp mã) - phải khớp công thức bên backend, và phải
  // gửi kèm khi áp mã để server tính đúng phần giảm áp dụng cho phí ship.
  const phiGiaoHangGoc = tongTienHang > 0 && tongTienHang >= NGUONG_MIEN_PHI_SHIP
    ? 0
    : (tongTienHang > 0 ? PHI_SHIP_MAC_DINH : 0)

  const apDungMa = async () => {
    if (!maNhap.trim()) return
    setDangApMa(true)
    try {
      const res = await khuyenMaiService.apDung({
        ma_giam_gia: maNhap.trim(),
        tong_tien_hang: tongTienHang,
        phi_giao_hang: phiGiaoHangGoc,
      })
      const data = res.data?.data
      setKhuyenMai(data)
      toast.success(res.data?.message || 'Áp dụng mã giảm giá thành công')
    } catch (err) {
      setKhuyenMai(null)
      toast.error(err.response?.data?.message || 'Mã giảm giá không hợp lệ')
    } finally {
      setDangApMa(false)
    }
  }

  const boMa = () => {
    setKhuyenMai(null)
    setMaNhap('')
  }

  const conHangHopLe = dsSanPhamDatHang.filter(i => (i.ma_SP?.so_luong_ton ?? 1) > 0)
  const coTheDatHang = dsSanPhamDatHang.length > 0 && conHangHopLe.length === dsSanPhamDatHang.length

  const soTienGiamDonHang   = khuyenMai?.so_tien_giam_don_hang || 0
  const soTienGiamVanChuyen = khuyenMai?.so_tien_giam_van_chuyen || 0
  const phiGiaoHangSauGiam  = Math.max(0, phiGiaoHangGoc - soTienGiamVanChuyen)
  const tongThanhToan       = Math.max(0, tongTienHang - soTienGiamDonHang + phiGiaoHangSauGiam)

  const datHang = async () => {
    if (!diaChiChonId) {
      toast.error('Vui lòng chọn địa chỉ giao hàng')
      return
    }
    if (!coTheDatHang) {
      toast.error('Có sản phẩm đã hết hàng, vui lòng quay lại giỏ hàng để cập nhật')
      return
    }
    const diaChi = diaChiList.find(dc => dc._id === diaChiChonId)
    if (!diaChi) {
      toast.error('Địa chỉ giao hàng không hợp lệ')
      return
    }

    setDangDatHang(true)
    try {
      const { data } = await taoDonHangAPI({
        dia_chi_giao_hang: {
          ho_ten: diaChi.ho_ten,
          so_dien_thoai: diaChi.so_dien_thoai,
          dia_chi: diaChi.dia_chi,
          phuong_xa: diaChi.phuong_xa,
          quan_huyen: diaChi.quan_huyen,
          tinh_thanh: diaChi.tinh_thanh,
        },
        phuong_thuc_thanh_toan: phuongThucTT,
        ghi_chu: ghiChu,
        ma_KM: khuyenMai?.ma_KM || undefined,
        // Chỉ đặt hàng đúng các sản phẩm đã chọn - backend sẽ giữ nguyên các
        // sản phẩm còn lại trong giỏ hàng (nếu có), không xóa/gộp nhầm.
        ma_SP_da_chon: maSPDaChonTuTruoc || undefined,
      })

      const donHangVuaTao = data?.data
      clearCart()

      // Thanh toán VNPay -> đơn hàng vẫn được tạo trước (trạng thái "chưa
      // thanh toán"), sau đó chuyển hẳn sang trang VNPay để nhập thẻ. Nếu
      // người dùng hủy giữa chừng, đơn vẫn còn đó, admin xử lý như đơn
      // COD chưa thanh toán chứ không bị mất.
      if (phuongThucTT === 'vnpay' && donHangVuaTao?._id) {
        try {
          const resUrl = await thanhToanService.taoUrlVNPay(donHangVuaTao._id)
          const paymentUrl = resUrl.data?.data?.paymentUrl
          if (paymentUrl) {
            window.location.href = paymentUrl
            return
          }
          throw new Error('Không lấy được URL thanh toán')
        } catch (errVnpay) {
          toast.error(
            errVnpay.response?.data?.message
            || 'Không tạo được URL thanh toán VNPay, đơn hàng vẫn được ghi nhận - vui lòng thanh toán lại trong trang Đơn hàng.'
          )
          navigate('/don-hang')
          return
        }
      }

      toast.success(data?.message || 'Đặt hàng thành công')
      navigate('/don-hang')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đặt hàng thất bại, vui lòng thử lại')
    } finally {
      setDangDatHang(false)
    }
  }

  if (dangTai) {
    return <div className="container py-5 text-center text-muted">Đang tải thông tin thanh toán...</div>
  }

  if (dsSanPhamDatHang.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4 className="mt-3 mb-2">
          {items.length === 0 ? 'Giỏ hàng của bạn đang trống' : 'Không tìm thấy sản phẩm cần thanh toán'}
        </h4>
        <p className="text-muted mb-4">
          {items.length === 0
            ? 'Hãy thêm sản phẩm vào giỏ trước khi thanh toán nhé!'
            : 'Sản phẩm bạn chọn có thể đã bị xóa khỏi giỏ hàng, vui lòng quay lại kiểm tra.'}
        </p>
        <Link to="/gio-hang" className="btn-fruit-primary">Quay lại giỏ hàng</Link>
      </div>
    )
  }

  return (
    <div className="container cart-page">
      <Link to="/gio-hang" className="cart-page__continue-link mb-2">
        <BiArrowBack /> Quay lại giỏ hàng
      </Link>
      <h1 className="cart-page__title">Thanh toán đơn hàng</h1>
      <p className="text-muted mb-4">{dsSanPhamDatHang.length} sản phẩm • Kiểm tra lại thông tin trước khi đặt hàng</p>

      <div className="cart-page__layout">
        {/* ── Cột trái: địa chỉ, thanh toán, ghi chú ── */}
        <div className="cart-page__list">
          {/* Địa chỉ giao hàng */}
          <div className="checkout-card">
            <div className="checkout-card__header">
              <h5>Địa chỉ giao hàng</h5>
              <button type="button" className="checkout-card__add-btn" onClick={moFormThem}>
                <BiPlus /> Thêm địa chỉ mới
              </button>
            </div>

            {diaChiList.length === 0 && (
              <p className="text-muted small mb-0">Bạn chưa có địa chỉ giao hàng nào. Vui lòng thêm địa chỉ để tiếp tục.</p>
            )}

            <div className="d-flex flex-column gap-2">
              {diaChiList.map(dc => (
                <label
                  key={dc._id}
                  className={'address-card' + (diaChiChonId === dc._id ? ' address-card--active' : '')}
                >
                  <input
                    type="radio" name="dia_chi" className="address-card__radio"
                    checked={diaChiChonId === dc._id}
                    onChange={() => setDiaChiChonId(dc._id)}
                  />
                  <div className="address-card__body">
                    <div className="address-card__top">
                      <span className="address-card__name">{dc.ho_ten}</span>
                      <span className="address-card__phone">{dc.so_dien_thoai}</span>
                      {dc.la_mac_dinh && <span className="address-card__default-badge">Mặc định</span>}
                    </div>
                    <div className="address-card__addr">{diaChiDayDu(dc)}</div>
                  </div>
                  <div className="address-card__actions">
                    <button type="button" className="address-card__action-btn" onClick={(e) => moFormSua(e, dc)} aria-label="Sửa địa chỉ">
                      <BiEdit />
                    </button>
                    <button type="button" className="address-card__action-btn address-card__action-btn--danger" onClick={(e) => xacNhanXoaDiaChi(e, dc)} aria-label="Xóa địa chỉ">
                      <BiTrash />
                    </button>
                  </div>
                  {diaChiChonId === dc._id && <BiCheckCircle className="address-card__check" />}
                </label>
              ))}
            </div>
          </div>

          {/* Phương thức thanh toán */}
          <div className="checkout-card">
            <div className="checkout-card__header">
              <h5>Phương thức thanh toán</h5>
            </div>
            <div className="d-flex flex-column gap-2">
              {PHUONG_THUC.map(pt => {
                const Icon = pt.icon
                return (
                  <label
                    key={pt.key}
                    className={
                      'payment-option'
                      + (phuongThucTT === pt.key ? ' payment-option--active' : '')
                      + (pt.chuaKhaDung ? ' payment-option--disabled' : '')
                    }
                  >
                    <input
                      type="radio" name="phuong_thuc_tt"
                      checked={phuongThucTT === pt.key}
                      disabled={pt.chuaKhaDung}
                      onChange={() => setPhuongThucTT(pt.key)}
                    />
                    <span className="payment-option__icon"><Icon /></span>
                    <div>
                      <div className="payment-option__label">{pt.label}</div>
                      <div className="payment-option__desc">{pt.mota}</div>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Ghi chú */}
          <div className="checkout-card">
            <div className="checkout-card__header">
              <h5>Ghi chú đơn hàng (không bắt buộc)</h5>
            </div>
            <textarea
              className="form-control"
              rows={3}
              placeholder="VD: Giao giờ hành chính, gọi trước khi giao..."
              value={ghiChu}
              onChange={(e) => setGhiChu(e.target.value)}
            />
          </div>
        </div>

        {/* ── Cột phải: tóm tắt đơn hàng ── */}
        <div className="cart-summary">
          <h5 className="cart-summary__title">Tóm tắt đơn hàng</h5>

          {/* Danh sách sản phẩm rút gọn - CHỈ hiện đúng những sản phẩm đang
              được thanh toán lần này, không phải cả giỏ hàng */}
          <div className="checkout-mini-list">
            {dsSanPhamDatHang.map(item => {
              const sp = item.ma_SP
              if (!sp) return null
              return (
                <div key={sp._id} className="checkout-mini-item">
                  <div className="checkout-mini-item__img">
                    {anhSP(sp) ? <img src={anhSP(sp)} alt={sp.ten_SP} /> : <BiImage size={18} color="#ccc" />}
                  </div>
                  <div className="checkout-mini-item__info">
                    <span className="checkout-mini-item__name">{sp.ten_SP}</span>
                    <span className="checkout-mini-item__qty">Số lượng: {item.so_luong} {sp.don_vi}</span>
                  </div>
                  <span className="checkout-mini-item__price">{Number(item.thanh_tien).toLocaleString('vi-VN')}đ</span>
                </div>
              )
            })}
          </div>

          <div className="cart-summary__divider" />

          {/* Mã giảm giá */}
          <div className="coupon-box">
            {khuyenMai ? (
              <div className="coupon-box__applied">
                <span><BiGift /> {maNhap.toUpperCase() || khuyenMai.ten_KM}</span>
                <button type="button" onClick={boMa} aria-label="Bỏ mã giảm giá"><BiX /></button>
              </div>
            ) : (
              <div className="coupon-box__input">
                <input
                  type="text"
                  placeholder="Nhập mã giảm giá"
                  value={maNhap}
                  onChange={(e) => setMaNhap(e.target.value.toUpperCase())}
                  disabled={dangApMa}
                />
                <button type="button" onClick={apDungMa} disabled={dangApMa || !maNhap.trim()}>
                  {dangApMa ? <BiLoaderAlt className="spin" /> : 'Áp dụng'}
                </button>
              </div>
            )}
          </div>

          <div className="cart-summary__divider" />

          <div className="cart-summary__row">
            <span>Tạm tính</span>
            <span>{Number(tongTienHang).toLocaleString('vi-VN')}₫</span>
          </div>
          {soTienGiamDonHang > 0 && (
            <div className="cart-summary__row" style={{ color: 'var(--color-danger)' }}>
              <span>Giảm giá đơn hàng</span>
              <span>-{Number(soTienGiamDonHang).toLocaleString('vi-VN')}₫</span>
            </div>
          )}
          <div className="cart-summary__row">
            <span>Phí vận chuyển</span>
            <span>
              {soTienGiamVanChuyen > 0 && phiGiaoHangGoc > 0 && (
                <s className="text-muted me-1">{phiGiaoHangGoc.toLocaleString('vi-VN')}₫</s>
              )}
              {phiGiaoHangSauGiam === 0 ? 'Miễn phí' : `${phiGiaoHangSauGiam.toLocaleString('vi-VN')}₫`}
            </span>
          </div>

          <div className="cart-summary__divider" />

          <div className="cart-summary__row cart-summary__row--total">
            <span>Tổng thanh toán</span>
            <span>{Number(tongThanhToan).toLocaleString('vi-VN')}₫</span>
          </div>

          <button
            type="button"
            className="btn-fruit-primary w-100 justify-content-center mt-3"
            disabled={dangDatHang || !coTheDatHang || !diaChiChonId}
            onClick={datHang}
          >
            {dangDatHang ? 'Đang xử lý...' : 'Đặt hàng'}
          </button>

          {!coTheDatHang && (
            <small className="text-danger d-block mt-2 text-center">
              Vui lòng quay lại giỏ hàng để xóa sản phẩm đã hết hàng
            </small>
          )}
        </div>
      </div>

      <DiaChiFormModal
        show={showFormDiaChi}
        onHide={() => setShowFormDiaChi(false)}
        onSaved={capNhatSauKhiLuu}
        laDiaChiDauTien={diaChiList.length === 0}
        diaChiSua={diaChiDangSua}
      />

      <ConfirmModal
        show={!!diaChiCanXoa}
        onHide={() => setDiaChiCanXoa(null)}
        onConfirm={xoaDiaChi}
        loading={dangXoaDiaChi}
        title="Xóa địa chỉ giao hàng"
        message={`Bạn có chắc muốn xóa địa chỉ của "${diaChiCanXoa?.ho_ten}"?`}
        confirmLabel="Xóa"
      />
    </div>
  )
}

export default CheckoutPage