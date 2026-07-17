import { Outlet } from 'react-router-dom'

// TODO: Import AdminSidebar, AdminHeader
const AdminLayout = () => (
  <div className="admin-wrapper">
    {/* <AdminSidebar /> */}
    <div className="admin-content">
      {/* <AdminHeader /> */}
      <main><Outlet /></main>
    </div>
  </div>
)

export default AdminLayout
