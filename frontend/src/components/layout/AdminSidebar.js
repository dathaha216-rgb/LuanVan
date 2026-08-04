import { NavLink } from 'react-router-dom'
import {
  BiLeaf, BiGridAlt, BiCategoryAlt, BiPackage, BiCart, BiArchive,
  BiStore, BiGroup, BiGift, BiTransferAlt, BiBot, BiStar, BiCog,
} from 'react-icons/bi'


const MENU = [
  { to: '/admin',              label: 'Dashboard',      icon: BiGridAlt,     end: true },
  { to: '/admin/san-pham',     label: 'Sản phẩm',        icon: BiPackage },
  { to: '/admin/danh-muc',     label: 'Danh mục',        icon: BiCategoryAlt },
  { to: '/admin/don-hang',     label: 'Đơn hàng',        icon: BiCart },
  { to: '/admin/kho',          label: 'Kho',              icon: BiArchive },
  { to: '/admin/nha-cung-cap', label: 'Nhà cung cấp',    icon: BiStore },
  { to: '/admin/nguoi-dung',   label: 'Khách hàng',      icon: BiGroup },
  { to: '/admin/khuyen-mai',   label: 'Khuyến mãi',      icon: BiGift },
  { to: '/admin/tu-van-ai',    label: 'Báo cáo AI',      icon: BiBot },
  { to: '/admin/danh-gia',     label: 'Đánh giá & bình luận', icon: BiStar },
]

const AdminSidebar = () => {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span className="admin-sidebar__brand-icon"><BiLeaf /></span>
        <div>
          <div className="admin-sidebar__brand-name">Fruit Admin</div>
          <div className="admin-sidebar__brand-sub">Management Portal</div>
        </div>
      </div>

      <nav className="admin-sidebar__nav">
        {MENU.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              'admin-sidebar__link' + (isActive ? ' admin-sidebar__link--active' : '')
            }
          >
            <Icon className="admin-sidebar__link-icon" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar__footer">
        <NavLink
          to="/admin/cai-dat"
          className={({ isActive }) =>
            'admin-sidebar__link' + (isActive ? ' admin-sidebar__link--active' : '')
          }
        >
          <BiCog className="admin-sidebar__link-icon" />
          <span>Cài đặt</span>
        </NavLink>
      </div>
    </aside>
  )
}

export default AdminSidebar