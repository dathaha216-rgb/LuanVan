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
  ho_ten: yup.string().required('Vui lòng nhập họ và tên'),
  email: yup.string().required('Vui lòng nhập email').email('Email không hợp lệ'),
  so_dien_thoai: yup
    .string()
    .required('Vui lòng nhập số điện thoại')
    .matches(/^(0|\+84)[0-9]{9,10}$/, 'Số điện thoại không hợp lệ'),
  mat_khau: yup.string().required('Vui lòng nhập mật khẩu').min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  xac_nhan_mat_khau: yup
    .string()
    .required('Vui lòng xác nhận mật khẩu')
    .oneOf([yup.ref('mat_khau')], 'Mật khẩu xác nhận không khớp'),
  dong_y: yup.bool().oneOf([true], 'Bạn cần đồng ý với điều khoản để tiếp tục'),
})

const RegisterPage = () => {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [hienMatKhau, setHienMatKhau] = useState(false)
  const [hienXacNhan, setHienXacNhan] = useState(false)
  const [dangGui, setDangGui] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    setDangGui(true)
    try {
      const { xac_nhan_mat_khau, dong_y, ngay_sinh, gioi_tinh, ...payload } = data
      const res = await authService.dangKy(payload)
      const { token, ...userInfo } = res.data.data
      localStorage.setItem('token', token)
      login(userInfo)
      toast.success(res.data.message || 'Đăng ký thành công')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đăng ký thất bại, vui lòng thử lại')
    } finally {
      setDangGui(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="row g-0">
        <AuthSidePanel
          headline="Dinh dưỡng tươi ngon"
          subtext="Khám phá hành trình sống khỏe cùng FruitShop. Nguồn thực phẩm hữu cơ cao cấp cho cơ thể và trí tuệ của bạn."
        />

        <div className="col-12 col-lg-6 auth-form-panel">
          <div className="auth-form-wrap">
            <span className="auth-logo mb-4 d-inline-flex">
              <i className="bi bi-apple"></i> FruitShop
            </span>

            <h3 className="fw-bold mb-1">Tạo tài khoản</h3>
            <p className="text-muted mb-4">Tham gia cộng đồng FruitShop ngay hôm nay.</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-3">
                <label className="form-label">Họ và tên</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-person"></i></span>
                  <input
                    type="text"
                    className={`form-control ${errors.ho_ten ? 'is-invalid' : ''}`}
                    placeholder="Nguyễn Văn A"
                    {...register('ho_ten')}
                  />
                  {errors.ho_ten && <div className="invalid-feedback">{errors.ho_ten.message}</div>}
                </div>
              </div>

              <div className="row">
                <div className="col-12 col-sm-6 mb-3">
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

                <div className="col-12 col-sm-6 mb-3">
                  <label className="form-label">Số điện thoại</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-telephone"></i></span>
                    <input
                      type="tel"
                      className={`form-control ${errors.so_dien_thoai ? 'is-invalid' : ''}`}
                      placeholder="0987654321"
                      {...register('so_dien_thoai')}
                    />
                    {errors.so_dien_thoai && <div className="invalid-feedback">{errors.so_dien_thoai.message}</div>}
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-12 col-sm-6 mb-3">
                  <label className="form-label">Mật khẩu</label>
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

                <div className="col-12 col-sm-6 mb-3">
                  <label className="form-label">Xác nhận mật khẩu</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-shield-lock"></i></span>
                    <input
                      type={hienXacNhan ? 'text' : 'password'}
                      className={`form-control ${errors.xac_nhan_mat_khau ? 'is-invalid' : ''}`}
                      placeholder="••••••••"
                      {...register('xac_nhan_mat_khau')}
                    />
                    <span className="input-group-text toggle-eye" onClick={() => setHienXacNhan(!hienXacNhan)}>
                      <i className={`bi ${hienXacNhan ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </span>
                    {errors.xac_nhan_mat_khau && <div className="invalid-feedback">{errors.xac_nhan_mat_khau.message}</div>}
                  </div>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-12 col-sm-6 mb-3 mb-sm-0">
                  <label className="form-label">Ngày sinh</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-calendar3"></i></span>
                    <input type="date" className="form-control" {...register('ngay_sinh')} />
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label d-block">Giới tính</label>
                  <div className="d-flex gap-3 pt-2">
                    <div className="form-check">
                      <input className="form-check-input" type="radio" value="nam" id="gtNam" defaultChecked {...register('gioi_tinh')} />
                      <label className="form-check-label" htmlFor="gtNam">Nam</label>
                    </div>
                    <div className="form-check">
                      <input className="form-check-input" type="radio" value="nu" id="gtNu" {...register('gioi_tinh')} />
                      <label className="form-check-label" htmlFor="gtNu">Nữ</label>
                    </div>
                    <div className="form-check">
                      <input className="form-check-input" type="radio" value="khac" id="gtKhac" {...register('gioi_tinh')} />
                      <label className="form-check-label" htmlFor="gtKhac">Khác</label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-check mb-3">
                <input
                  type="checkbox"
                  className={`form-check-input ${errors.dong_y ? 'is-invalid' : ''}`}
                  id="dongY"
                  {...register('dong_y')}
                />
                <label className="form-check-label" htmlFor="dongY" style={{ fontSize: '.88rem' }}>
                  Tôi đồng ý với <span className="link-brand">Điều khoản và Điều kiện</span> cùng{' '}
                  <span className="link-brand">Chính sách bảo mật</span> của FruitShop.
                </label>
                {errors.dong_y && <div className="invalid-feedback d-block">{errors.dong_y.message}</div>}
              </div>

              <button type="submit" className="btn btn-brand w-100 d-flex align-items-center justify-content-center gap-2" disabled={dangGui}>
                {dangGui ? (
                  <>
                    <span className="spinner-border spinner-border-sm"></span> Đang xử lý...
                  </>
                ) : (
                  <>
                    Hoàn tất đăng ký <i className="bi bi-arrow-right"></i>
                  </>
                )}
              </button>

              <p className="text-center mt-4 mb-0" style={{ fontSize: '.9rem' }}>
                Bạn đã có tài khoản?{' '}
                <Link to="/dang-nhap" className="link-brand">Đăng nhập</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
