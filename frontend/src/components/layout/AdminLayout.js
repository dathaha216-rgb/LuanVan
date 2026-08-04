import { Outlet } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'

const AdminLayout = () => (
  <div className="admin-wrapper">
    <AdminSidebar />
    <div className="admin-content">
      <main className="admin-main"><Outlet /></main>
    </div>
  </div>
)

export default AdminLayout