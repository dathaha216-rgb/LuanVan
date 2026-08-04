import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge, Table, Pagination, Dropdown } from 'react-bootstrap'
import toast from 'react-hot-toast'
import {
  BiPlus, BiLeaf, BiPackage, BiCheckCircle, BiBlock,
  BiDotsVerticalRounded, BiEdit, BiTrash, BiDownload, BiFilterAlt, BiImage,
} from 'react-icons/bi'

import AdminHeader from '../../components/layout/AdminHeader'
import DanhMucFormModal from '../../components/admin/DanhMucFormModal'
import ConfirmModal from '../../components/admin/ConfirmModal'
import { danhMucService } from '../../services/danhMucService'

const GIOI_HAN = 5

const TAB_LOC = [
  { key: 'tat_ca',    label: 'Tất cả trạng thái', trang_thai: '' },
  { key: 'hoat_dong', label: 'Đang hoạt động',    trang_thai: 'true'  },
  { key: 'tam_ngung', label: 'Tạm ngừng',          trang_thai: 'false' },
]

// ── Component phân trang tái sử dụng ──────────────────────────────────────────
const PhanTrang = ({ trang, tongSoTrang, onChuyenTrang }) => {
  if (tongSoTrang <= 1) return null
  const soTrang = Array.from({ length: tongSoTrang }, (_, i) => i + 1)
    .filter(s => s === 1 || s === tongSoTrang || Math.abs(s - trang) <= 1)

  return (
    <div className="admin-panel__pagination">
      <Pagination>
        <Pagination.Prev disabled={trang === 1} onClick={() => onChuyenTrang(trang - 1)}>Trước</Pagination.Prev>
        {soTrang.reduce((acc, s, i, arr) => {
          if (i > 0 && s - arr[i - 1] > 1) acc.push(<Pagination.Ellipsis key={`e${i}`} disabled />)
          acc.push(
            <Pagination.Item key={s} active={s === trang} onClick={() => onChuyenTrang(s)}>{s}</Pagination.Item>
          )
          return acc
        }, [])}
        <Pagination.Next disabled={trang === tongSoTrang} onClick={() => onChuyenTrang(trang + 1)}>Sau</Pagination.Next>
      </Pagination>
    </div>
  )
}

const DanhMucManager = () => {
  const [danhSach,  setDanhSach]  = useState([])
  const [dangTai,   setDangTai]   = useState(true)
  const [trang,     setTrang]     = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,     setTotal]     = useState(0)

  // Thống kê toàn bộ (không phụ thuộc filter/trang)
  const [thongKe, setThongKe] = useState({ tong: 0, hoatDong: 0, tamNgung: 0 })

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')

  const [showForm,        setShowForm]        = useState(false)
  const [danhMucDangSua,  setDanhMucDangSua]  = useState(null)
  const [showXoa,         setShowXoa]         = useState(false)
  const [danhMucChoXoa,   setDanhMucChoXoa]   = useState(null)
  const [dangXoa,         setDangXoa]         = useState(false)

  // Debounce tìm kiếm
  const debounceRef = useRef()

  const tabHienTai = TAB_LOC.find(t => t.key === tabDangChon)

  // ── Tải dữ liệu có phân trang ──────────────────────────────────────────────
  const taiDuLieu = useCallback(async (trangMoi = 1, tuKhoaMoi = tuKhoa) => {
    setDangTai(true)
    try {
      const res = await danhMucService.layDanhSach({
        trang:      trangMoi,
        gioi_han:   GIOI_HAN,
        tim_kiem:   tuKhoaMoi || undefined,
        trang_thai: tabHienTai?.trang_thai,
      })
      const { data, total: t, tong_trang } = res.data
      setDanhSach(data || [])
      setTotal(t || 0)
      setTongSoTrang(tong_trang || 1)
      setTrang(trangMoi)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được danh mục')
    } finally {
      setDangTai(false)
    }
  }, [tuKhoa, tabHienTai])

  // Tải thống kê tổng quan (gọi 1 lần và khi có thay đổi dữ liệu)
  const taiThongKe = useCallback(async () => {
    try {
      const [tatCa, hoatDong, tamNgung] = await Promise.all([
        danhMucService.layDanhSach({ gioi_han: 1, trang: 1 }),
        danhMucService.layDanhSach({ gioi_han: 1, trang: 1, trang_thai: 'true' }),
        danhMucService.layDanhSach({ gioi_han: 1, trang: 1, trang_thai: 'false' }),
      ])
      setThongKe({
        tong:     tatCa.data?.total || 0,
        hoatDong: hoatDong.data?.total || 0,
        tamNgung: tamNgung.data?.total || 0,
      })
    } catch { /* bỏ qua */ }
  }, [])

  // Load lần đầu
  useEffect(() => { taiDuLieu(1); taiThongKe() }, [])

  // Khi đổi tab
  useEffect(() => { taiDuLieu(1, tuKhoa) }, [tabDangChon])

  // Debounce tìm kiếm
  const handleTimKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => taiDuLieu(1, val), 400)
  }

  const chuyenTrang = (so) => taiDuLieu(so, tuKhoa)

  // ── Hành động ──────────────────────────────────────────────────────────────
  const xacNhanXoa = async () => {
    if (!danhMucChoXoa) return
    setDangXoa(true)
    try {
      await danhMucService.xoa(danhMucChoXoa._id)
      toast.success('Đã tạm ngừng danh mục')
      setShowXoa(false)
      await Promise.all([taiDuLieu(trang), taiThongKe()])
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thất bại')
    } finally {
      setDangXoa(false)
    }
  }

  const handleSaved = async () => {
    await Promise.all([taiDuLieu(trang), taiThongKe()])
  }

  return (
    <div className="admin-page">
      <AdminHeader searchValue={tuKhoa} onSearchChange={handleTimKiem} searchPlaceholder="Tìm kiếm danh mục..." />

      <div className="admin-page__body">
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Quản lý danh mục</h1>
            <p className="admin-page__subtitle">Sắp xếp và quản lý các loại hoa quả trong hệ thống.</p>
          </div>
          <button className="btn-fruit-primary" onClick={() => { setDanhMucDangSua(null); setShowForm(true) }}>
            <BiPlus /> Thêm danh mục mới
          </button>
        </div>

        {/* Stat cards */}
        <div className="stat-cards">
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiLeaf /></div>
            <div className="stat-card__value">{thongKe.tong}</div>
            <div className="stat-card__label">Tổng danh mục</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiCheckCircle /></div>
            <div className="stat-card__value">{thongKe.hoatDong}</div>
            <div className="stat-card__label">Đang hoạt động</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--red"><BiBlock /></div>
            <div className="stat-card__value">{thongKe.tamNgung}</div>
            <div className="stat-card__label">Tạm ngưng</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--orange"><BiPackage /></div>
            <div className="stat-card__value">{total}</div>
            <div className="stat-card__label">Kết quả hiện tại</div>
          </div>
        </div>

        {/* Bảng */}
        <div className="admin-panel">
          <div className="admin-panel__toolbar">
            <div className="admin-tabs">
              {TAB_LOC.map(tab => (
                <button key={tab.key}
                  className={'admin-tabs__btn' + (tabDangChon === tab.key ? ' admin-tabs__btn--active' : '')}
                  onClick={() => setTabDangChon(tab.key)}>
                  {tab.label}
                </button>
              ))}
              <span className="admin-panel__count">
                {total} danh mục • trang {trang}/{tongSoTrang}
              </span>
            </div>
            <div className="admin-panel__tools">
              <button className="admin-icon-btn" title="Bộ lọc"><BiFilterAlt /></button>
              <button className="admin-icon-btn" title="Xuất dữ liệu"><BiDownload /></button>
            </div>
          </div>

          <Table responsive hover className="admin-table">
            <thead>
              <tr>
                <th>Hình ảnh</th>
                <th>Tên danh mục</th>
                <th>Trạng thái</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dangTai && <tr><td colSpan={4} className="text-center py-4 text-muted">Đang tải...</td></tr>}
              {!dangTai && danhSach.length === 0 && (
                <tr><td colSpan={4} className="text-center py-4 text-muted">Không có danh mục nào</td></tr>
              )}
              {!dangTai && danhSach.map(dm => (
                <tr key={dm._id}>
                  <td>
                    <div className="admin-table__thumb">
                      {dm.hinh_anh
                        ? <img src={dm.hinh_anh} alt={dm.ten_DM} />
                        : <BiImage className="admin-table__thumb-placeholder" />}
                    </div>
                  </td>
                  <td>
                    <div className="admin-table__name">{dm.ten_DM}</div>
                    {dm.mo_ta && <div className="admin-table__desc">{dm.mo_ta}</div>}
                  </td>
                  <td>
                    <Badge bg={dm.trang_thai ? 'success' : 'secondary'} className="admin-badge">
                      {dm.trang_thai ? 'Hoạt động' : 'Tạm ngưng'}
                    </Badge>
                  </td>
                  <td className="text-end">
                    <Dropdown align="end">
                      <Dropdown.Toggle as="button" className="admin-icon-btn admin-icon-btn--plain">
                        <BiDotsVerticalRounded />
                      </Dropdown.Toggle>
                      <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} renderOnMount>
                        <Dropdown.Item onClick={() => { setDanhMucDangSua(dm); setShowForm(true) }}>
                          <BiEdit className="me-2" /> Sửa
                        </Dropdown.Item>
                        <Dropdown.Item className="text-danger" onClick={() => { setDanhMucChoXoa(dm); setShowXoa(true) }}>
                          <BiTrash className="me-2" /> Tạm ngưng
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          <PhanTrang trang={trang} tongSoTrang={tongSoTrang} onChuyenTrang={chuyenTrang} />
        </div>
      </div>

      <DanhMucFormModal
        show={showForm} onHide={() => setShowForm(false)}
        danhMuc={danhMucDangSua} onSaved={handleSaved}
      />
      <ConfirmModal
        show={showXoa} onHide={() => setShowXoa(false)}
        onConfirm={xacNhanXoa} loading={dangXoa}
        title="Tạm ngưng danh mục"
        message={`Danh mục "${danhMucChoXoa?.ten_DM || ''}" sẽ bị ẩn. Bạn có chắc chắn?`}
        confirmLabel="Tạm ngưng"
      />
    </div>
  )
}

export default DanhMucManager