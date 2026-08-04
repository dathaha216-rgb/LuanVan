import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import { BiLock, BiShow, BiHide } from 'react-icons/bi'

import { nguoiDungService } from '../../../services/nguoiDungService'

const schema = yup.object({
  mat_khau_cu: yup.string().required('Vui lòng nhập mật khẩu hiện tại'),
  mat_khau_moi: yup.string().required('Vui lòng nhập mật khẩu mới').min(6, 'Mật khẩu mới tối thiểu 6 ký tự'),
  xac_nhan_mat_khau: yup.string()
    .required('Vui lòng xác nhận mật khẩu mới')
    .oneOf([yup.ref('mat_khau_moi')], 'Mật khẩu xác nhận không khớp'),
})

const DoiMatKhauTab = () => {
  const [hienCu, setHienCu] = useState(false)
  const [hienMoi, setHienMoi] = useState(false)
  const [hienXacNhan, setHienXacNhan] = useState(false)

  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    try {
      const res = await nguoiDungService.doiMatKhau({
        mat_khau_cu: data.mat_khau_cu,
        mat_khau_moi: data.mat_khau_moi,
      })
      toast.success(res.data?.message || 'Đổi mật khẩu thành công')
      reset()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đổi mật khẩu thất bại')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ maxWidth: 420 }}>
      <div className="mb-3">
        <label className="form-label">Mật khẩu hiện tại</label>
        <div className="input-group">
          <span className="input-group-text"><BiLock /></span>
          <input
            type={hienCu ? 'text' : 'password'}
            className={`form-control ${errors.mat_khau_cu ? 'is-invalid' : ''}`}
            {...register('mat_khau_cu')}
          />
          <span className="input-group-text" role="button" onClick={() => setHienCu(!hienCu)}>
            {hienCu ? <BiHide /> : <BiShow />}
          </span>
          {errors.mat_khau_cu && <div className="invalid-feedback">{errors.mat_khau_cu.message}</div>}
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label">Mật khẩu mới</label>
        <div className="input-group">
          <span className="input-group-text"><BiLock /></span>
          <input
            type={hienMoi ? 'text' : 'password'}
            className={`form-control ${errors.mat_khau_moi ? 'is-invalid' : ''}`}
            {...register('mat_khau_moi')}
          />
          <span className="input-group-text" role="button" onClick={() => setHienMoi(!hienMoi)}>
            {hienMoi ? <BiHide /> : <BiShow />}
          </span>
          {errors.mat_khau_moi && <div className="invalid-feedback">{errors.mat_khau_moi.message}</div>}
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label">Xác nhận mật khẩu mới</label>
        <div className="input-group">
          <span className="input-group-text"><BiLock /></span>
          <input
            type={hienXacNhan ? 'text' : 'password'}
            className={`form-control ${errors.xac_nhan_mat_khau ? 'is-invalid' : ''}`}
            {...register('xac_nhan_mat_khau')}
          />
          <span className="input-group-text" role="button" onClick={() => setHienXacNhan(!hienXacNhan)}>
            {hienXacNhan ? <BiHide /> : <BiShow />}
          </span>
          {errors.xac_nhan_mat_khau && <div className="invalid-feedback">{errors.xac_nhan_mat_khau.message}</div>}
        </div>
      </div>

      <button type="submit" className="btn-fruit-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Đang lưu...' : 'Đổi mật khẩu'}
      </button>
    </form>
  )
}

export default DoiMatKhauTab
