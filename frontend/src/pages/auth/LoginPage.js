import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import toast from 'react-hot-toast'

import { authService } from '../../services/authService'
import useAuthStore from '../../store/authStore'
import AuthSidePanel from '../../components/auth/AuthSidePanel'
import '../../assets/styles/auth.css'

const schema = yup.object({
  email: yup
    .string()
    .required('Vui lòng nhập email')
    .email('Email không hợp lệ'),
  mat_khau: yup
    .string()
    .required('Vui lòng nhập mật khẩu')
    .min(6, 'Mật khẩu tối thiểu 6 ký tự'),
})

const LoginPage = () => {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [hienMatKhau, setHienMatKhau] = useState(false)
  const [dangGui, setDangGui] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    setDangGui(true)
    try {
      const res = await authService.dangNhap(data)
      const { token, ...userInfo } = res.data.data
      localStorage.setItem('token', token)
      login(userInfo)
      toast.success(res.data.message || 'Đăng nhập thành công')

      const laAdmin = userInfo?.vai_tro === 'admin' || userInfo?.vai_tro === 'quan_ly'
      navigate(laAdmin ? '/admin' : '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đăng nhập thất bại, vui lòng thử lại')
    } finally {
      setDangGui(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="row g-0">
        <AuthSidePanel
          headline="Sức khỏe từ thiên nhiên"
          subtext="Khám phá nguồn dinh dưỡng hữu cơ tinh khiết nhất, được tuyển chọn bởi AI dành riêng cho bạn."
        />

        <div className="col-12 col-lg-6 auth-form-panel">
          <div className="auth-form-wrap">
            <span className="auth-logo mb-4 d-inline-flex">
              <i className="bi bi-apple"></i> FruitShop
            </span>

            <h3 className="fw-bold mb-1">Chào mừng trở lại</h3>
            <p className="text-muted mb-4">Vui lòng đăng nhập để tiếp tục hành trình sống khỏe.</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    placeholder="example@fruitshop.vn"
                    {...register('email')}
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
                </div>
              </div>

              <div className="mb-2">
                <div className="d-flex justify-content-between">
                  <label className="form-label">Mật khẩu</label>
                  <Link to="/quen-mat-khau" className="link-brand" style={{ fontSize: '.85rem' }}>
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-lock"></i></span>
                  <input
                    type={hienMatKhau ? 'text' : 'password'}
                    className={`form-control ${errors.mat_khau ? 'is-invalid' : ''}`}
                    placeholder="••••••••"
                    {...register('mat_khau')}
                  />
                  <span className="input-group-text toggle-eye" onClick={() => setHienMatKhau(!hienMatKhau)}>
                    <i className={`bi ${hienMatKhau ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </span>
                  {errors.mat_khau && <div className="invalid-feedback">{errors.mat_khau.message}</div>}
                </div>
              </div>

              <div className="form-check mb-3 mt-3">
                <input type="checkbox" className="form-check-input" id="ghiNho" />
                <label className="form-check-label" htmlFor="ghiNho" style={{ fontSize: '.9rem' }}>
                  Ghi nhớ đăng nhập
                </label>
              </div>

              <button type="submit" className="btn btn-brand w-100 d-flex align-items-center justify-content-center gap-2" disabled={dangGui}>
                {dangGui ? (
                  <>
                    <span className="spinner-border spinner-border-sm"></span> Đang xử lý...
                  </>
                ) : (
                  <>
                    Đăng nhập ngay <i className="bi bi-arrow-right"></i>
                  </>
                )}
              </button>

              <div className="divider-text">HOẶC TIẾP TỤC VỚI</div>

              <div className="row g-2">
                <div className="col-6">
                  <button type="button" className="btn btn-outline-brand w-100 d-flex align-items-center justify-content-center gap-2">
                    <i className="bi bi-google"></i> Google
                  </button>
                </div>
                <div className="col-6">
                  <button type="button" className="btn btn-outline-brand w-100 d-flex align-items-center justify-content-center gap-2">
                    <i className="bi bi-facebook"></i> Facebook
                  </button>
                </div>
              </div>

              <p className="text-center mt-4 mb-0" style={{ fontSize: '.9rem' }}>
                Chưa có tài khoản?{' '}
                <Link to="/dang-ky" className="link-brand">Đăng ký ngay</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage