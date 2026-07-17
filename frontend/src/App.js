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
import AIAdvisor     from './pages/ai/AIAdvisor'

// Pages - Auth
import LoginPage    from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Pages - Admin
import Dashboard       from './pages/admin/Dashboard'
import ProductManager  from './pages/admin/ProductManager'
import OrderManager    from './pages/admin/OrderManager'
import UserManager     from './pages/admin/UserManager'

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>

        {/* Auth routes */}
        <Route path="/dang-nhap"  element={<LoginPage />} />
        <Route path="/dang-ky"    element={<RegisterPage />} />

        {/* User routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index               element={<HomePage />} />
          <Route path="san-pham"     element={<ProductList />} />
          <Route path="san-pham/:slug" element={<ProductDetail />} />
          <Route path="tu-van-ai"    element={<AIAdvisor />} />

          {/* Protected user routes */}
          <Route element={<PrivateRoute />}>
            <Route path="gio-hang"   element={<CartPage />} />
            <Route path="dat-hang"   element={<CheckoutPage />} />
            <Route path="don-hang"   element={<OrderHistory />} />
            <Route path="tai-khoan"  element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index                  element={<Dashboard />} />
            <Route path="san-pham"        element={<ProductManager />} />
            <Route path="don-hang"        element={<OrderManager />} />
            <Route path="nguoi-dung"      element={<UserManager />} />
          </Route>
        </Route>

      </Routes>
    </Router>
  )
}

export default App
