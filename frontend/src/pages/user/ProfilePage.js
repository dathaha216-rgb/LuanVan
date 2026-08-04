import { useState } from 'react'
import { BiUser, BiLock, BiMapPin, BiHeart, BiPackage } from 'react-icons/bi'

import useAuthStore from '../../store/authStore'
import ThongTinTab from '../../components/user/ProfilePage/ThongTinTab'
import DoiMatKhauTab from '../../components/user/ProfilePage/DoiMatKhauTab'
import DiaChiTab from '../../components/user/ProfilePage/DiaChiTab'
import HoSoSucKhoeTab from '../../components/user/ProfilePage/HoSoSucKhoeTab'
import DonHangTab from '../../components/user/ProfilePage/DonHangTab'

const TABS = [
  { key: 'thong-tin', label: 'Thông tin cá nhân', icon: BiUser,    Component: ThongTinTab },
  { key: 'don-hang',  label: 'Đơn hàng của tôi',   icon: BiPackage, Component: DonHangTab },
  { key: 'dia-chi',   label: 'Sổ địa chỉ',         icon: BiMapPin, Component: DiaChiTab },
  { key: 'suc-khoe',  label: 'Hồ sơ sức khỏe',     icon: BiHeart,  Component: HoSoSucKhoeTab },
  { key: 'mat-khau',  label: 'Đổi mật khẩu',       icon: BiLock,   Component: DoiMatKhauTab },
]

const ProfilePage = () => {
  const userInfo = useAuthStore((s) => s.userInfo)
  const [tabDangChon, setTabDangChon] = useState('thong-tin')

  const tabHienTai = TABS.find((t) => t.key === tabDangChon) || TABS[0]
  const TabDangHienThi = tabHienTai.Component

  return (
    <div className="container py-4 profile-page">
      <div className="section-block__header">
        <h2>Tài khoản của tôi</h2>
      </div>

      <div className="profile-layout">
        {/* Sidebar tabs */}
        <aside className="profile-sidebar">
          <div className="profile-sidebar__user">
            <img
              src={userInfo?.anh_dai_dien || 'https://ui-avatars.com/api/?background=28a745&color=fff&name=' + encodeURIComponent(userInfo?.ho_ten || 'U')}
              alt="avatar"
            />
            <div>
              <div className="fw-semibold">{userInfo?.ho_ten}</div>
              <div className="text-muted small">{userInfo?.email}</div>
            </div>
          </div>

          <nav className="profile-sidebar__nav">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={'profile-sidebar__link' + (tabDangChon === tab.key ? ' profile-sidebar__link--active' : '')}
                onClick={() => setTabDangChon(tab.key)}
              >
                <tab.icon /> {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Nội dung tab */}
        <div className="profile-content">
          <div className="profile-content__head">
            <tabHienTai.icon />
            <h4>{tabHienTai.label}</h4>
          </div>
          <TabDangHienThi />
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
