import { Navigate, Outlet } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const AdminRoute = () => {
  const { isAuthenticated, isAdmin } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/dang-nhap" replace />
  if (!isAdmin())       return <Navigate to="/" replace />
  return <Outlet />
}

export default AdminRoute
