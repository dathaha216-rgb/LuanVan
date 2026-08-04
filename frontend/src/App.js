import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Layouts
import MainLayout from './components/layout/MainLayout'
import AdminLayout from './components/layout/AdminLayout'

// Route guards
import PrivateRoute from './components/common/PrivateRoute'
import AdminRoute   from './components/common/AdminRoute'

// Pages - User
import HomePage      from './pages/user/HomePage'
import ProductList   from './pages/user/ProductList'
import ProductDetail from './pages/user/ProductDetail'
import CartPage      from './pages/user/CartPage'
import CheckoutPage  from './pages/user/CheckoutPage'
import OrderHistory  from './pages/user/OrderHistory'
import ProfilePage   from './pages/user/ProfilePage'
import FavoritesPage from './pages/user/FavoritesPage'
import PromotionsPage from './pages/user/PromotionsPage'
import NotificationsPage from './pages/user/NotificationsPage'
import AIAdvisor     from './pages/ai/AIAdvisor'
import VNPayReturnPage from './pages/user/VNPayReturnPage'
import OrderDetailPage from './pages/user/OrderDetailPage'
// Pages - Auth
import LoginPage          from './pages/auth/LoginPage'
import RegisterPage       from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage  from './pages/auth/ResetPasswordPage'
// Pages - Admin
import Dashboard       from './pages/admin/Dashboard'
import ProductManager  from './pages/admin/ProductManager'
import OrderManager    from './pages/admin/OrderManager'
import UserManager     from './pages/admin/UserManager'
import DanhMucManager  from './pages/admin/DanhMucManager'
import KhoManager      from './pages/admin/KhoManager'
import NhaCungCapManager from './pages/admin/NhaCungCapManager'
import KhuyenMaiManager  from './pages/admin/KhuyenMaiManager'
import AIManager       from './pages/admin/AIManager'
import DanhGiaManager  from './pages/admin/DanhGiaManager'
function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>

        {/* Auth routes */}
        <Route path="/dang-nhap"      element={<LoginPage />} />
        <Route path="/dang-ky"        element={<RegisterPage />} />
        <Route path="/quen-mat-khau"  element={<ForgotPasswordPage />} />
          <Route path="/dat-lai-mat-khau/:token" element={<ResetPasswordPage />} />
        {/* User routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index               element={<HomePage />} />
          <Route path="san-pham"     element={<ProductList />} />
          <Route path="san-pham/:slug" element={<ProductDetail />} />
          <Route path="tu-van-ai"    element={<AIAdvisor />} />
          <Route path="khuyen-mai"   element={<PromotionsPage />} />
          <Route path="thanh-toan/vnpay-return" element={<VNPayReturnPage />} />
          
          {/* Protected user routes */}
          <Route element={<PrivateRoute />}>
            <Route path="gio-hang"   element={<CartPage />} />
            <Route path="dat-hang"   element={<CheckoutPage />} />
            <Route path="don-hang"   element={<OrderHistory />} />
            <Route path="don-hang/:id" element={<OrderDetailPage />} />
            <Route path="thong-bao"  element={<NotificationsPage />} />
            <Route path="tai-khoan"  element={<ProfilePage />} />
            <Route path="yeu-thich"  element={<FavoritesPage />} />
          </Route>
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index                  element={<Dashboard />} />
            <Route path="danh-muc"        element={<DanhMucManager />} />
            <Route path="san-pham"        element={<ProductManager />} />
            <Route path="don-hang"        element={<OrderManager />} />
            <Route path="nguoi-dung"      element={<UserManager />} />
            <Route path="kho"             element={<KhoManager />} />
            <Route path="nha-cung-cap" element={<NhaCungCapManager />} />
            <Route path="khuyen-mai"   element={<KhuyenMaiManager />} />
            <Route path="tu-van-ai"    element={<AIManager />} />
            <Route path="danh-gia"     element={<DanhGiaManager />} />
          </Route>
        </Route>

      </Routes>
    </Router>
  )
}

export default App