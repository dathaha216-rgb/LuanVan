import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { BiPlus, BiEdit, BiTrash, BiCheckCircle } from 'react-icons/bi'

import { nguoiDungService } from '../../../services/nguoiDungService'
import DiaChiFormModal from '../DiaChiFormModal'
import ConfirmModal from '../../admin/ConfirmModal'

const diaChiDayDu = (dc) =>
  [dc.dia_chi, dc.phuong_xa, dc.tinh_thanh].filter(Boolean).join(', ')

const DiaChiTab = () => {
  const [danhSach, setDanhSach] = useState([])
  const [dangTai,  setDangTai]  = useState(true)

  const [showForm,   setShowForm]   = useState(false)
  const [diaChiSua,  setDiaChiSua]  = useState(null)
  const [showXoa,    setShowXoa]    = useState(false)
  const [diaChiXoa,  setDiaChiXoa]  = useState(null)
  const [dangXoa,    setDangXoa]    = useState(false)

  const taiDanhSach = () => {
    setDangTai(true)
    nguoiDungService.layDiaChi()
      .then((res) => setDanhSach(res.data?.data || []))
      .catch(() => toast.error('Không tải được danh sách địa chỉ'))
      .finally(() => setDangTai(false))
  }

  useEffect(() => { taiDanhSach() }, [])

  const moThemMoi = () => { setDiaChiSua(null); setShowForm(true) }
  const moSua = (dc) => { setDiaChiSua(dc); setShowForm(true) }

  const datMacDinh = async (dc) => {
    try {
      const res = await nguoiDungService.datMacDinh(dc._id)
      setDanhSach(res.data?.data || [])
      toast.success('Đã đặt làm địa chỉ mặc định')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại')
    }
  }

  const xacNhanXoa = async () => {
    if (!diaChiXoa) return
    setDangXoa(true)
    try {
      const res = await nguoiDungService.xoaDiaChi(diaChiXoa._id)
      setDanhSach(res.data?.data || [])
      toast.success('Đã xóa địa chỉ')
      setShowXoa(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xóa thất bại')
    } finally {
      setDangXoa(false)
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className="text-muted mb-0">Quản lý các địa chỉ giao hàng của bạn.</p>
        <button type="button" className="btn-fruit-outline" onClick={moThemMoi}>
          <BiPlus /> Thêm địa chỉ mới
        </button>
      </div>

      {dangTai && <p className="text-muted">Đang tải...</p>}

      {!dangTai && danhSach.length === 0 && (
        <p className="text-muted">Bạn chưa có địa chỉ giao hàng nào.</p>
      )}

      <div className="d-flex flex-column gap-2">
        {danhSach.map((dc) => (
          <div key={dc._id} className="address-card address-card--static">
            <div className="address-card__body">
              <div className="address-card__top">
                <span className="address-card__name">{dc.ho_ten}</span>
                <span className="address-card__phone">{dc.so_dien_thoai}</span>
                {dc.la_mac_dinh && <span className="address-card__default-badge">Mặc định</span>}
              </div>
              <div className="address-card__addr">{diaChiDayDu(dc)}</div>
            </div>
            <div className="address-card__actions">
              {!dc.la_mac_dinh && (
                <button type="button" className="address-card__action-btn" title="Đặt làm mặc định" onClick={() => datMacDinh(dc)}>
                  <BiCheckCircle />
                </button>
              )}
              <button type="button" className="address-card__action-btn" title="Sửa" onClick={() => moSua(dc)}>
                <BiEdit />
              </button>
              <button
                type="button" className="address-card__action-btn address-card__action-btn--danger" title="Xóa"
                onClick={() => { setDiaChiXoa(dc); setShowXoa(true) }}
              >
                <BiTrash />
              </button>
            </div>
          </div>
        ))}
      </div>

      <DiaChiFormModal
        show={showForm}
        onHide={() => setShowForm(false)}
        diaChiSua={diaChiSua}
        laDiaChiDauTien={danhSach.length === 0}
        onSaved={(ds) => setDanhSach(ds)}
      />

      <ConfirmModal
        show={showXoa} onHide={() => setShowXoa(false)}
        onConfirm={xacNhanXoa} loading={dangXoa}
        title="Xóa địa chỉ"
        message="Địa chỉ này sẽ bị xóa khỏi sổ địa chỉ của bạn. Bạn có chắc chắn?"
        confirmLabel="Xóa"
      />
    </div>
  )
}

export default DiaChiTab
