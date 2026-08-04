import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import toast from 'react-hot-toast'

import { authService } from '../../services/authService'
import '../../assets/styles/auth.css'

const schema = yup.object({
  email: yup.string().required('Vui lòng nhập email').email('Email không hợp lệ'),
})

const ForgotPasswordPage = () => {
  const [dangGui, setDangGui] = useState(false)
  const [daGui, setDaGui] = useState(false)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    setDangGui(true)
    try {
      const res = await authService.quenMatKhau(data.email)
      toast.success(res.data.message || 'Đã gửi mã xác minh, vui lòng kiểm tra email')
      setDaGui(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể gửi mã xác minh, vui lòng thử lại')
    } finally {
      setDangGui(false)
    }
  }

  return (
    <div className="auth-page forgot-page">
      <span className="auth-logo mb-4">
        <i className="bi bi-apple"></i> FruitShop
      </span>

      <div className="card forgot-card p-4 p-sm-5">
        <div className="card-body text-center p-0">
          {daGui ? (
            <>
              <div className="forgot-icon-circle">
                <i className="bi bi-envelope-check"></i>
              </div>
              <h4 className="fw-bold mb-2">Kiểm tra email của bạn</h4>
              <p className="text-muted mb-4">
                Chúng tôi đã gửi mã xác minh khôi phục tài khoản đến <strong>{getValues('email')}</strong>.
                Vui lòng kiểm tra hộp thư đến (và cả mục thư rác).
              </p>
              <Link to="/dang-nhap" className="btn btn-brand w-100">
                <i className="bi bi-arrow-left me-2"></i> Quay lại đăng nhập
              </Link>
            </>
          ) : (
            <>
              <div className="forgot-icon-circle">
                <i className="bi bi-shield-lock"></i>
              </div>
              <h4 className="fw-bold mb-2">Quên mật khẩu?</h4>
              <p className="text-muted mb-4">
                Nhập email của bạn để nhận mã xác minh khôi phục tài khoản.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="text-start">
                <label className="form-label">Địa chỉ Email</label>
                <div className="input-group mb-3">
                  <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    placeholder="example@fruitshop.vn"
                    {...register('email')}
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
                </div>

                <button type="submit" className="btn btn-brand w-100 d-flex align-items-center justify-content-center gap-2" disabled={dangGui}>
                  {dangGui ? (
                    <>
                      <span className="spinner-border spinner-border-sm"></span> Đang gửi...
                    </>
                  ) : (
                    <>
                      Gửi mã xác minh <i className="bi bi-arrow-right"></i>
                    </>
                  )}
                </button>

                <p className="text-center mt-4 mb-0" style={{ fontSize: '.9rem' }}>
                  <Link to="/dang-nhap" className="link-brand">
                    <i className="bi bi-arrow-left me-1"></i> Quay lại đăng nhập
                  </Link>
                </p>
              </form>
            </>
          )}
        </div>
      </div>

      <p className="forgot-footer mt-4 text-center">
        © 2026 FruitShop. Premium Organic Nutrition.
        <a href="/dieu-khoan">Điều khoản</a>·
        <a href="/bao-mat">Bảo mật</a>·
        <a href="/ho-tro">Hỗ trợ</a>
      </p>
    </div>
  )
}

export default ForgotPasswordPage
