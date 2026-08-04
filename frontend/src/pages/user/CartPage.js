import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BiTrash, BiMinus, BiPlus, BiCart, BiArrowBack, BiImage, BiCheck } from 'react-icons/bi'

import useCartStore from '../../store/cartStore'
import { layGioHangAPI, themGioHangAPI, capNhatGioHangAPI, xoaKhoiGioHangAPI, xoaGioHangAPI } from '../../services/api'
import ConfirmModal from '../../components/admin/ConfirmModal'

const anhSP = (sp) => {
  if (!sp?.hinh_anh?.length) return null
  const a = sp.hinh_anh[0]
  return typeof a === 'string' ? a : a?.url
}

const CartPage = () => {
  const navigate = useNavigate()
  const { items, tongTienTam, setCart } = useCartStore()

  const [dangTai, setDangTai] = useState(true)
  const [dangCapNhatId, setDangCapNhatId] = useState(null)
  const [showXoaTatCa, setShowXoaTatCa] = useState(false)
  const [dangXoaTatCa, setDangXoaTatCa] = useState(false)

  // Danh sách mã sản phẩm (ma_SP) đang được tích chọn để thanh toán.
  const [selectedIds, setSelectedIds] = useState([])

  // Giá trị số lượng đang được gõ tay cho từng sản phẩm (key = ma_SP).
  // Chỉ tồn tại trong lúc người dùng đang gõ, cho phép gõ thẳng số lớn (vd 30)
  // thay vì phải bấm nút +/- nhiều lần. Được chốt (gọi API) khi rời ô nhập.
  const [soLuongDangNhap, setSoLuongDangNhap] = useState({})

  useEffect(() => {
    taiGioHang()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const idHopLe = (sp) => sp?.so_luong_ton > 0

  const taiGioHang = async () => {
    setDangTai(true)
    try {
      const res = await layGioHangAPI()
      const gh = res.data?.data || {}
      setCart(gh)
      // Mặc định tích chọn sẵn tất cả sản phẩm còn hàng khi mới vào trang.
      const idsMacDinh = (gh.san_pham || [])
        .filter(i => idHopLe(i.ma_SP))
        .map(i => i.ma_SP._id)
      setSelectedIds(idsMacDinh)
    } catch {
      toast.error('Không tải được giỏ hàng')
    } finally {
      setDangTai(false)
    }
  }

  const toggleChon = (maSP) => {
    setSelectedIds(prev => prev.includes(maSP) ? prev.filter(id => id !== maSP) : [...prev, maSP])
  }

  const dsIdConHang = items.filter(i => idHopLe(i.ma_SP)).map(i => i.ma_SP._id)
  const daChonTatCa = dsIdConHang.length > 0 && dsIdConHang.every(id => selectedIds.includes(id))

  const toggleChonTatCa = () => {
    setSelectedIds(daChonTatCa ? [] : dsIdConHang)
  }

  const doiSoLuong = async (maSP, soLuongMoi, tonKho) => {
    if (soLuongMoi < 1) return // không cho giảm dưới 1, KHÔNG tự xóa sản phẩm
    if (tonKho != null && soLuongMoi > tonKho) {
      toast.error(`Chỉ còn ${tonKho} sản phẩm trong kho`)
      return
    }
    setDangCapNhatId(maSP)
    try {
      const res = await capNhatGioHangAPI(maSP, { so_luong: soLuongMoi })
      setCart(res.data?.data || {})
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Cập nhật giỏ hàng thất bại')
    } finally {
      setDangCapNhatId(null)
    }
  }

  const onChangeSoLuongInput = (maSP, gt) => {
    if (gt === '' || /^\d+$/.test(gt)) {
      setSoLuongDangNhap(prev => ({ ...prev, [maSP]: gt }))
    }
  }

  const chotSoLuongInput = (maSP, hienTai, tonKho) => {
    const raw = soLuongDangNhap[maSP]
    // Bỏ giá trị đang gõ ngay - dù có chốt sang API hay không, hiển thị
    // sẽ tự quay về item.so_luong (giá trị nguồn thật) sau khi state cập nhật.
    setSoLuongDangNhap(prev => {
      const con = { ...prev }
      delete con[maSP]
      return con
    })
    if (raw === undefined) return
    let n = parseInt(raw, 10)
    if (Number.isNaN(n) || n < 1) n = 1
    if (tonKho != null && n > tonKho) {
      toast.error(`Chỉ còn ${tonKho} sản phẩm trong kho`)
      n = tonKho
    }
    if (n !== hienTai) doiSoLuong(maSP, n, tonKho)
  }

  const xoaSanPham = async (maSP) => {
    setDangCapNhatId(maSP)
    try {
      const res = await xoaKhoiGioHangAPI(maSP)
      setCart(res.data?.data || {})
      setSelectedIds(prev => prev.filter(id => id !== maSP)) // bỏ luôn khỏi danh sách đang chọn
      toast.success('Đã xóa sản phẩm khỏi giỏ hàng')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Xóa sản phẩm thất bại')
    } finally {
      setDangCapNhatId(null)
    }
  }

  const xacNhanXoaTatCa = async () => {
    setDangXoaTatCa(true)
    try {
      await xoaGioHangAPI()
      setCart({ san_pham: [], tong_tien_tam: 0 })
      setSelectedIds([])
      toast.success('Đã xóa toàn bộ giỏ hàng')
      setShowXoaTatCa(false)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Xóa giỏ hàng thất bại')
    } finally {
      setDangXoaTatCa(false)
    }
  }

  // Tổng tiền chỉ tính trên những sản phẩm ĐANG ĐƯỢC TÍCH CHỌN, không phải
  // toàn bộ giỏ hàng nữa - để khớp với việc cho phép chọn từng phần khi thanh toán.
  const sanPhamDaChon = items.filter(i => selectedIds.includes(i.ma_SP?._id))
  const tongTienDaChon = sanPhamDaChon.reduce((acc, i) => acc + i.thanh_tien, 0)
  const coTheThanhToan = selectedIds.length > 0

  const chuyenToiThanhToan = () => {
    if (!coTheThanhToan) return
    navigate('/dat-hang', { state: { maSPDaChon: selectedIds } })
  }

  if (dangTai) {
    return <div className="container py-5 text-center text-muted">Đang tải giỏ hàng...</div>
  }

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <BiCart size={56} color="#ccc" />
        <h4 className="mt-3 mb-2">Giỏ hàng của bạn đang trống</h4>
        <p className="text-muted mb-4">Hãy khám phá các loại trái cây tươi ngon của FruitShop nhé!</p>
        <Link to="/san-pham" className="btn-fruit-primary">Tiếp tục mua sắm</Link>
      </div>
    )
  }

  return (
    <div className="container cart-page">
      <h1 className="cart-page__title">Giỏ hàng của bạn</h1>
      <p className="text-muted mb-4">{items.length} sản phẩm trong giỏ hàng</p>

      <div className="cart-page__layout">
        {/* ── Danh sách sản phẩm ── */}
        <div className="cart-page__list">
          {/* Chọn tất cả */}
          <label className="cart-select-all">
            <input
              type="checkbox"
              checked={daChonTatCa}
              disabled={dsIdConHang.length === 0}
              onChange={toggleChonTatCa}
            />
            <span>
              Chọn tất cả ({selectedIds.length}/{dsIdConHang.length} sản phẩm còn hàng)
            </span>
          </label>

          {items.map((item) => {
            const sp = item.ma_SP
            if (!sp) return null
            const tonKho = sp.so_luong_ton
            const hetHang = tonKho === 0
            const vuotTon = tonKho != null && item.so_luong > tonKho
            const daChon = selectedIds.includes(sp._id)

            return (
              <div
                key={sp._id}
                className={'cart-item' + (hetHang ? ' cart-item--het-hang' : '')}
                style={{ display: 'flex', alignItems: 'center', gap: 14 }}
              >
                <input
                  type="checkbox"
                  className="cart-item__checkbox"
                  checked={daChon}
                  disabled={hetHang}
                  onChange={() => toggleChon(sp._id)}
                  title={hetHang ? 'Sản phẩm hết hàng, không thể chọn' : ''}
                  style={{ width: 18, height: 18, flexShrink: 0, accentColor: 'var(--color-primary)' }}
                />

                <Link to={`/san-pham/${sp.slug}`} className="cart-item__img">
                  {anhSP(sp) ? <img src={anhSP(sp)} alt={sp.ten_SP} /> : <BiImage size={28} color="#ccc" />}
                </Link>

                <div className="cart-item__info" style={{ flex: 1 }}>
                  <Link to={`/san-pham/${sp.slug}`} className="cart-item__name">{sp.ten_SP}</Link>
                  <div className="cart-item__unit-price">
                    {Number(item.gia).toLocaleString('vi-VN')}₫/{sp.don_vi}
                  </div>
                  {hetHang && <div className="cart-item__warning">Sản phẩm hiện đã hết hàng</div>}
                  {!hetHang && vuotTon && (
                    <div className="cart-item__warning">Chỉ còn {tonKho} {sp.don_vi} trong kho</div>
                  )}
                </div>

                <div className="cart-item__qty">
                  <button
                    type="button" disabled={dangCapNhatId === sp._id || hetHang || item.so_luong <= 1}
                    onClick={() => doiSoLuong(sp._id, item.so_luong - 1, tonKho)}
                  ><BiMinus /></button>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="cart-item__qty-input"
                    disabled={dangCapNhatId === sp._id || hetHang}
                    value={soLuongDangNhap[sp._id] !== undefined ? soLuongDangNhap[sp._id] : item.so_luong}
                    onChange={(e) => onChangeSoLuongInput(sp._id, e.target.value)}
                    onBlur={() => chotSoLuongInput(sp._id, item.so_luong, tonKho)}
                    onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }}
                  />
                  <button
                    type="button" disabled={dangCapNhatId === sp._id || hetHang || (tonKho != null && item.so_luong >= tonKho)}
                    onClick={() => doiSoLuong(sp._id, item.so_luong + 1, tonKho)}
                  ><BiPlus /></button>
                </div>

                <div className="cart-item__total">
                  {Number(item.thanh_tien).toLocaleString('vi-VN')}₫
                </div>

                <button
                  type="button" className="cart-item__remove"
                  disabled={dangCapNhatId === sp._id}
                  onClick={() => xoaSanPham(sp._id)}
                  aria-label="Xóa sản phẩm"
                >
                  <BiTrash />
                </button>
              </div>
            )
          })}

          <div className="cart-page__actions-row">
            <Link to="/san-pham" className="cart-page__continue-link">
              <BiArrowBack /> Tiếp tục mua sắm
            </Link>
            <button type="button" className="cart-page__clear-btn" onClick={() => setShowXoaTatCa(true)}>
              <BiTrash /> Xóa toàn bộ giỏ hàng
            </button>
          </div>
        </div>

        {/* ── Tóm tắt đơn hàng ── */}
        <div className="cart-summary">
          <h5 className="cart-summary__title">Tóm tắt đơn hàng</h5>
          <p className="text-muted mb-3" style={{ fontSize: 13, marginTop: -8 }}>
            Đã chọn {selectedIds.length} / {items.length} sản phẩm để thanh toán
          </p>

          <div className="cart-summary__row">
            <span>Tạm tính</span>
            <span>{Number(tongTienDaChon).toLocaleString('vi-VN')}₫</span>
          </div>
          <div className="cart-summary__row cart-summary__row--muted">
            <span>Phí vận chuyển</span>
            <span>Tính ở bước thanh toán</span>
          </div>

          <div className="cart-summary__divider" />

          <div className="cart-summary__row cart-summary__row--total">
            <span>Tổng cộng</span>
            <span>{Number(tongTienDaChon).toLocaleString('vi-VN')}₫</span>
          </div>

          <button
            type="button"
            className="btn-fruit-primary w-100 justify-content-center mt-3"
            disabled={!coTheThanhToan}
            onClick={chuyenToiThanhToan}
          >
            {coTheThanhToan ? <><BiCheck /> Tiến hành thanh toán</> : 'Tiến hành thanh toán'}
          </button>
          {!coTheThanhToan && (
            <small className="text-danger d-block mt-2 text-center">
              Vui lòng tích chọn ít nhất 1 sản phẩm còn hàng để thanh toán
            </small>
          )}
        </div>
      </div>

      <ConfirmModal
        show={showXoaTatCa}
        onHide={() => setShowXoaTatCa(false)}
        onConfirm={xacNhanXoaTatCa}
        loading={dangXoaTatCa}
        title="Xóa toàn bộ giỏ hàng"
        message="Toàn bộ sản phẩm trong giỏ hàng sẽ bị xóa. Bạn có chắc chắn?"
        confirmLabel="Xóa tất cả"
      />
    </div>
  )
}

export default CartPage
