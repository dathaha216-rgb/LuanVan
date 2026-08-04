import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import { BiCamera } from 'react-icons/bi'

import { authService } from '../../../services/authService'
import useAuthStore from '../../../store/authStore'

const schema = yup.object({
  ho_ten: yup.string().required('Vui lòng nhập họ tên'),
  so_dien_thoai: yup.string()
    .transform((v) => v || '')
    .matches(/^$|^(0|\+84)[0-9]{9,10}$/, 'Số điện thoại không hợp lệ'),
  ngay_sinh: yup.string()
    .transform((v) => v || '')
    .test('khong-o-tuong-lai', 'Ngày sinh không thể ở tương lai', (v) => !v || new Date(v) <= new Date()),
})


const veDinhDangInputDate = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '')

const ThongTinTab = () => {
  const userInfo = useAuthStore((s) => s.userInfo)
  const capNhatUser = useAuthStore((s) => s.capNhatUser)

  const [anhFile, setAnhFile] = useState(null)

  const [anhBlobTam, setAnhBlobTam] = useState('')
  const anhHienThi = anhBlobTam || userInfo?.anh_dai_dien

  const {
    register, handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      ho_ten: userInfo?.ho_ten || '',
      so_dien_thoai: userInfo?.so_dien_thoai || '',
      ngay_sinh: veDinhDangInputDate(userInfo?.ngay_sinh),
    },
  })

  const chonAnh = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAnhFile(file)
    setAnhBlobTam(URL.createObjectURL(file))
  }

  const onSubmit = async (data) => {
    const fd = new FormData()
    fd.append('ho_ten', data.ho_ten)
    fd.append('so_dien_thoai', data.so_dien_thoai || '')
    fd.append('ngay_sinh', data.ngay_sinh || '')
    if (anhFile) fd.append('anh_dai_dien', anhFile)

    try {
      const res = await authService.capNhatThongTin(fd)
      const daCapNhat = res.data?.data
      capNhatUser(daCapNhat)
      // Đồng bộ lại đúng ảnh mà SERVER xác nhận đã lưu, không giữ blob tạm
      // nữa - nếu vì lý do gì đó server không nhận được ảnh mới (vd lỗi
      // upload Cloudinary) thì người dùng sẽ THẤY NGAY ảnh cũ quay lại thay
      // vì tưởng lầm là đã lưu thành công.
      setAnhBlobTam('')
      setAnhFile(null)
      toast.success(res.data?.message || 'Cập nhật thông tin thành công')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cập nhật thất bại, vui lòng thử lại')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="profile-avatar-row">
        <label className="profile-avatar-upload">
          <img src={anhHienThi || 'https://ui-avatars.com/api/?background=28a745&color=fff&name=' + encodeURIComponent(userInfo?.ho_ten || 'U')} alt="Ảnh đại diện" />
          <span className="profile-avatar-upload__overlay"><BiCamera /></span>
          <input type="file" accept="image/*" hidden onChange={chonAnh} />
        </label>
        <div>
          <div className="fw-semibold">{userInfo?.ho_ten}</div>
          <div className="text-muted small">Bấm vào ảnh để đổi ảnh đại diện</div>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-sm-6">
          <label className="form-label">Họ và tên</label>
          <input className={`form-control ${errors.ho_ten ? 'is-invalid' : ''}`} {...register('ho_ten')} />
          {errors.ho_ten && <div className="invalid-feedback">{errors.ho_ten.message}</div>}
        </div>
        <div className="col-sm-6">
          <label className="form-label">Số điện thoại</label>
          <input className={`form-control ${errors.so_dien_thoai ? 'is-invalid' : ''}`} placeholder="09xxxxxxxx" {...register('so_dien_thoai')} />
          {errors.so_dien_thoai && <div className="invalid-feedback">{errors.so_dien_thoai.message}</div>}
        </div>
        <div className="col-sm-6">
          <label className="form-label">Ngày sinh</label>
          <input
            type="date"
            className={`form-control ${errors.ngay_sinh ? 'is-invalid' : ''}`}
            max={new Date().toISOString().slice(0, 10)}
            {...register('ngay_sinh')}
          />
          {errors.ngay_sinh && <div className="invalid-feedback">{errors.ngay_sinh.message}</div>}
        </div>
        <div className="col-sm-6">
          <label className="form-label">Email</label>
          <input className="form-control" value={userInfo?.email || ''} disabled />
          <div className="form-text">Email dùng để đăng nhập, không thể thay đổi.</div>
        </div>
      </div>

      <button type="submit" className="btn-fruit-primary mt-4" disabled={isSubmitting}>
        {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
      </button>
    </form>
  )
}

export default ThongTinTab
