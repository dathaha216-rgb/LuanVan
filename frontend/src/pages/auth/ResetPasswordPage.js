import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import toast from 'react-hot-toast'

import { authService } from '../../services/authService'
import '../../assets/styles/auth.css'

const schema = yup.object({
  mat_khau_moi: yup.string().required('Vui lòng nhập mật khẩu mới').min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  xac_nhan_mat_khau: yup.string()
    .required('Vui lòng nhập lại mật khẩu')
    .oneOf([yup.ref('mat_khau_moi')], 'Mật khẩu nhập lại không khớp'),
})

const ResetPasswordPage = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const [dangGui, setDangGui] = useState(false)
  const [daXong, setDaXong] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    setDangGui(true)
    try {
      const res = await authService.datLaiMatKhau(token, { mat_khau_moi: data.mat_khau_moi })
      toast.success(res.data.message || 'Đặt lại mật khẩu thành công')
      setDaXong(true)
      // Token dùng 1 lần và sẽ hết hạn - đưa thẳng về trang đăng nhập sau vài
      // giây thay vì để người dùng tự bấm, tránh họ F5 lại trang này và bị
      // lỗi "token không hợp lệ" (token đã bị xóa khỏi DB sau khi dùng xong).
      setTimeout(() => navigate('/dang-nhap'), 2500)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn')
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
          {daXong ? (
            <>
              <div className="forgot-icon-circle">
                <i className="bi bi-check-circle"></i>
              </div>
              <h4 className="fw-bold mb-2">Đặt lại mật khẩu thành công!</h4>
              <p className="text-muted mb-4">
                Đang chuyển bạn đến trang đăng nhập...
              </p>
              <Link to="/dang-nhap" className="btn btn-brand w-100">
                <i className="bi bi-arrow-left me-2"></i> Đăng nhập ngay
              </Link>
            </>
          ) : (
            <>
              <div className="forgot-icon-circle">
                <i className="bi bi-shield-lock"></i>
              </div>
              <h4 className="fw-bold mb-2">Đặt lại mật khẩu</h4>
              <p className="text-muted mb-4">
                Nhập mật khẩu mới cho tài khoản của bạn.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="text-start">
                <label className="form-label">Mật khẩu mới</label>
                <div className="input-group mb-3">
                  <span className="input-group-text"><i className="bi bi-lock"></i></span>
                  <input
                    type="password"
                    className={`form-control ${errors.mat_khau_moi ? 'is-invalid' : ''}`}
                    placeholder="Ít nhất 6 ký tự"
                    {...register('mat_khau_moi')}
                  />
                  {errors.mat_khau_moi && <div className="invalid-feedback">{errors.mat_khau_moi.message}</div>}
                </div>

                <label className="form-label">Nhập lại mật khẩu mới</label>
                <div className="input-group mb-3">
                  <span className="input-group-text"><i className="bi bi-lock"></i></span>
                  <input
                    type="password"
                    className={`form-control ${errors.xac_nhan_mat_khau ? 'is-invalid' : ''}`}
                    placeholder="Nhập lại mật khẩu vừa chọn"
                    {...register('xac_nhan_mat_khau')}
                  />
                  {errors.xac_nhan_mat_khau && <div className="invalid-feedback">{errors.xac_nhan_mat_khau.message}</div>}
                </div>

                <button type="submit" className="btn btn-brand w-100 d-flex align-items-center justify-content-center gap-2" disabled={dangGui}>
                  {dangGui ? (
                    <>
                      <span className="spinner-border spinner-border-sm"></span> Đang lưu...
                    </>
                  ) : (
                    <>
                      Đặt lại mật khẩu <i className="bi bi-arrow-right"></i>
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

export default ResetPasswordPage