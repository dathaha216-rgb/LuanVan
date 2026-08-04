import { BiSearch, BiBell, BiMessageDetail, BiCog } from 'react-icons/bi'
import useAuthStore from '../../store/authStore'

const AdminHeader = ({ searchValue, onSearchChange, searchPlaceholder }) => {
  const { userInfo } = useAuthStore()

  const tenHienThi = userInfo?.ho_ten || userInfo?.ten || 'Admin User'
  const vaiTro = userInfo?.vai_tro === 'admin' ? 'Super Administrator' : 'Quản lý'
  const chuCai = tenHienThi.charAt(0).toUpperCase()

  return (
    <header className="admin-header">
      <div className="admin-header__search">
        <BiSearch />
        <input
          type="text"
          placeholder={searchPlaceholder || 'Tìm kiếm...'}
          value={searchValue ?? ''}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
      </div>

      <div className="admin-header__actions">
        <button className="admin-header__icon-btn" type="button" aria-label="Thông báo">
          <BiBell />
        </button>
        <button className="admin-header__icon-btn" type="button" aria-label="Tin nhắn">
          <BiMessageDetail />
        </button>
        <button className="admin-header__icon-btn" type="button" aria-label="Cài đặt">
          <BiCog />
        </button>

        <div className="admin-header__user">
          <div className="admin-header__user-info">
            <div className="admin-header__user-name">{tenHienThi}</div>
            <div className="admin-header__user-role">{vaiTro}</div>
          </div>
          <div className="admin-header__avatar">{chuCai}</div>
        </div>
      </div>
    </header>
  )
}

export default AdminHeader