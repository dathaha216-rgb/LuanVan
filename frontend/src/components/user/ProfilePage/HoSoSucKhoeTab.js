import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { BiX, BiInfoCircle } from 'react-icons/bi'

import { hoSoSucKhoeService } from '../../../services/hoSoSucKhoeService'

const FORM_RONG = {
  tuoi: '', gioi_tinh: '', can_nang: '', chieu_cao: '',
  tinh_trang_suc_khoe: '', muc_tieu_dinh_duong: '', di_ung: [],
}

const HoSoSucKhoeTab = () => {
  const [form, setForm] = useState(FORM_RONG)
  const [diUngNhap, setDiUngNhap] = useState('')
  const [dangTai, setDangTai] = useState(true)
  const [dangLuu, setDangLuu] = useState(false)

  useEffect(() => {
    hoSoSucKhoeService.layCuaToi()
      .then((res) => {
        const hoSo = res.data?.data
        if (hoSo) {
          setForm({
            tuoi: hoSo.tuoi ?? '',
            gioi_tinh: hoSo.gioi_tinh || '',
            can_nang: hoSo.can_nang ?? '',
            chieu_cao: hoSo.chieu_cao ?? '',
            tinh_trang_suc_khoe: hoSo.tinh_trang_suc_khoe || '',
            muc_tieu_dinh_duong: hoSo.muc_tieu_dinh_duong || '',
            di_ung: hoSo.di_ung || [],
          })
        }
      })
      .catch(() => toast.error('Không tải được hồ sơ sức khỏe'))
      .finally(() => setDangTai(false))
  }, [])

  const themDiUng = (e) => {
    e.preventDefault()
    const gia_tri = diUngNhap.trim()
    if (!gia_tri) return
    if (form.di_ung.includes(gia_tri)) { setDiUngNhap(''); return }
    setForm({ ...form, di_ung: [...form.di_ung, gia_tri] })
    setDiUngNhap('')
  }

  const xoaDiUng = (item) => {
    setForm({ ...form, di_ung: form.di_ung.filter((d) => d !== item) })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setDangLuu(true)
    try {
      const payload = {
        ...form,
        tuoi: form.tuoi === '' ? undefined : Number(form.tuoi),
        can_nang: form.can_nang === '' ? undefined : Number(form.can_nang),
        chieu_cao: form.chieu_cao === '' ? undefined : Number(form.chieu_cao),
      }
      const res = await hoSoSucKhoeService.capNhat(payload)
      toast.success(res.data?.message || 'Cập nhật hồ sơ sức khỏe thành công')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cập nhật thất bại, vui lòng thử lại')
    } finally {
      setDangLuu(false)
    }
  }

  if (dangTai) return <p className="text-muted">Đang tải...</p>

  return (
    <form onSubmit={onSubmit}>
      <div className="profile-hint">
        <BiInfoCircle />
        <span>Thông tin này giúp <strong>Trợ lý AI</strong> tư vấn trái cây phù hợp với thể trạng và mục tiêu sức khỏe của riêng bạn hơn.</span>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-sm-4">
          <label className="form-label">Tuổi</label>
          <input type="number" min={1} max={120} className="form-control"
            value={form.tuoi} onChange={(e) => setForm({ ...form, tuoi: e.target.value })} />
        </div>
        <div className="col-sm-4">
          <label className="form-label">Giới tính</label>
          <select className="form-select" value={form.gioi_tinh} onChange={(e) => setForm({ ...form, gioi_tinh: e.target.value })}>
            <option value="">-- Chọn --</option>
            <option value="nam">Nam</option>
            <option value="nu">Nữ</option>
            <option value="khac">Khác</option>
          </select>
        </div>
        <div className="col-sm-4" />

        <div className="col-sm-6">
          <label className="form-label">Cân nặng (kg)</label>
          <input type="number" min={1} className="form-control"
            value={form.can_nang} onChange={(e) => setForm({ ...form, can_nang: e.target.value })} />
        </div>
        <div className="col-sm-6">
          <label className="form-label">Chiều cao (cm)</label>
          <input type="number" min={50} className="form-control"
            value={form.chieu_cao} onChange={(e) => setForm({ ...form, chieu_cao: e.target.value })} />
        </div>

        <div className="col-12">
          <label className="form-label">Tình trạng sức khỏe</label>
          <textarea className="form-control" rows={2} placeholder="VD: Tiểu đường type 2, huyết áp cao..."
            value={form.tinh_trang_suc_khoe} onChange={(e) => setForm({ ...form, tinh_trang_suc_khoe: e.target.value })} />
        </div>

        <div className="col-12">
          <label className="form-label">Mục tiêu dinh dưỡng</label>
          <textarea className="form-control" rows={2} placeholder="VD: Giảm cân, tăng cường vitamin C, ăn kiêng ít đường..."
            value={form.muc_tieu_dinh_duong} onChange={(e) => setForm({ ...form, muc_tieu_dinh_duong: e.target.value })} />
        </div>

        <div className="col-12">
          <label className="form-label">Dị ứng (nếu có)</label>
          <div className="d-flex gap-2 mb-2">
            <input
              className="form-control" placeholder="VD: Dứa, xoài... rồi nhấn Enter"
              value={diUngNhap}
              onChange={(e) => setDiUngNhap(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && themDiUng(e)}
            />
            <button type="button" className="btn-fruit-outline" onClick={themDiUng}>Thêm</button>
          </div>
          {form.di_ung.length > 0 && (
            <div className="d-flex flex-wrap gap-2">
              {form.di_ung.map((d) => (
                <span key={d} className="profile-tag">
                  {d}
                  <button type="button" onClick={() => xoaDiUng(d)}><BiX /></button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <button type="submit" className="btn-fruit-primary mt-4" disabled={dangLuu}>
        {dangLuu ? 'Đang lưu...' : 'Lưu hồ sơ sức khỏe'}
      </button>
    </form>
  )
}

export default HoSoSucKhoeTab
