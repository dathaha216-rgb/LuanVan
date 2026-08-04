import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BiLeaf, BiSearch, BiHeart, BiCart, BiUser, BiLogOut, BiListUl,
} from 'react-icons/bi'
import { Dropdown } from 'react-bootstrap'

import useAuthStore from '../../store/authStore'
import useCartStore from '../../store/cartStore'
import useYeuThichStore from '../../store/yeuThichStore'
import { layGioHangAPI, dangXuatAPI } from '../../services/api'
import { yeuThichService } from '../../services/yeuThichService'
import NotificationDropdown from './NotificationDropdown'

const NAV_LINKS = [
  { to: '/',            label: 'Trang chủ' },
  { to: '/san-pham',    label: 'Sản phẩm' },
  { to: '/tu-van-ai',   label: 'Tư vấn AI' },
  { to: '/khuyen-mai',  label: 'Khuyến mãi' },
]

const Header = () => {
  const navigate = useNavigate()
  const { isAuthenticated, userInfo, logout } = useAuthStore()
  const { tongSoLuong, setCart } = useCartStore()
  const { setDanhSach: setDanhSachYeuThich, clear: clearYeuThich } = useYeuThichStore()
  const [tuKhoa, setTuKhoa] = useState('')
  const [anhLoi, setAnhLoi] = useState(false)

  useEffect(() => {
    setAnhLoi(false)
  }, [userInfo?.anh_dai_dien])

  useEffect(() => {
    if (!isAuthenticated) return
    layGioHangAPI().then(res => setCart(res.data?.data || {})).catch(() => {})

    yeuThichService.layDanhSach()
      .then(res => setDanhSachYeuThich((res.data?.data || []).map(item => item.ma_SP)))
      .catch(() => {})
  }, [isAuthenticated, setCart, setDanhSachYeuThich])

  const handleSearch = (e) => {
    e.preventDefault()
    if (tuKhoa.trim()) navigate(`/san-pham?tim_kiem=${encodeURIComponent(tuKhoa.trim())}`)
  }

  const handleLogout = async () => {
    try { await dangXuatAPI() } catch { /* bỏ qua lỗi mạng khi đăng xuất */ }
    localStorage.removeItem('token')
    logout()
    clearYeuThich()
    navigate('/')
  }

  return (
    <header className="shop-header">
      <div className="shop-header__inner">
        <Link to="/" className="shop-header__brand">
          <span className="shop-header__brand-icon"><BiLeaf /></span>
          <span className="shop-header__brand-name">FruitShop</span>
        </Link>

        <nav className="shop-header__nav">
          {NAV_LINKS.map(l => (
            <Link key={l.to} to={l.to} className="shop-header__nav-link">{l.label}</Link>
          ))}
        </nav>

        <form className="shop-header__search" onSubmit={handleSearch}>
          <BiSearch />
          <input
            type="text"
            placeholder="Tìm kiếm trái cây..."
            value={tuKhoa}
            onChange={(e) => setTuKhoa(e.target.value)}
          />
        </form>

        <div className="shop-header__actions">
          <Link to="/yeu-thich" className="shop-header__icon-btn" aria-label="Yêu thích">
            <BiHeart />
          </Link>
          <NotificationDropdown isAuthenticated={isAuthenticated} />
          <Link to="/gio-hang" className="shop-header__icon-btn" aria-label="Giỏ hàng">
            <BiCart />
            {tongSoLuong > 0 && <span className="shop-header__badge">{tongSoLuong}</span>}
          </Link>

          {isAuthenticated ? (
            <Dropdown align="end">
              {/* bsPrefix ghi đè "dropdown-toggle" mặc định của react-bootstrap -
                  đó chính là class khiến Bootstrap tự vẽ mũi tên (::after). Đặt
                  bsPrefix = đúng class của mình -> không còn class "dropdown-toggle"
                  nữa -> hết mũi tên, không cần đụng tới CSS. */}
              <Dropdown.Toggle as="button" bsPrefix="shop-header__avatar-btn">
                <span className="shop-header__avatar">
                  {userInfo?.anh_dai_dien && !anhLoi ? (
                    <img
                      src={userInfo.anh_dai_dien}
                      alt={userInfo?.ho_ten || 'Avatar'}
                      onError={() => setAnhLoi(true)}
                    />
                  ) : (
                    (userInfo?.ho_ten || 'U').charAt(0).toUpperCase()
                  )}
                </span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item as={Link} to="/tai-khoan"><BiUser className="me-2" />Tài khoản</Dropdown.Item>
                <Dropdown.Item as={Link} to="/don-hang"><BiListUl className="me-2" />Đơn hàng của tôi</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="text-danger">
                  <BiLogOut className="me-2" />Đăng xuất
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          ) : (
            <Link to="/dang-nhap" className="shop-header__login-btn">Đăng nhập</Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
