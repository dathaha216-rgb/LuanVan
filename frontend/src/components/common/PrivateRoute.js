import { Navigate, Outlet } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const PrivateRoute = () => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <Outlet /> : <Navigate to="/dang-nhap" replace />
}

export default PrivateRoute
