import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge, Table, Pagination, Dropdown, Modal, Form, Button, Row, Col } from 'react-bootstrap'
import toast from 'react-hot-toast'
import {
  BiPlus, BiGroup, BiCheckCircle, BiBlock, BiDotsVerticalRounded,
  BiEdit, BiLockAlt, BiLockOpenAlt, BiFilterAlt, BiDownload, BiUser,
} from 'react-icons/bi'

import AdminHeader from '../../components/layout/AdminHeader'
import ConfirmModal from '../../components/admin/ConfirmModal'
import API from '../../services/api'

const GIOI_HAN = 5

const VAI_TRO_CONFIG = {
  khach_hang: { label: 'Khách hàng', bg: 'secondary' },
  quan_ly:    { label: 'Quản lý',    bg: 'info'      },
  admin:      { label: 'Admin',      bg: 'danger'    },
}

const TAB_LOC = [
  { key: 'tat_ca',     label: 'Tất cả',      vai_tro: '' },
  { key: 'khach_hang', label: 'Khách hàng',  vai_tro: 'khach_hang' },
  { key: 'quan_ly',    label: 'Quản lý',     vai_tro: 'quan_ly' },
]

// ── Phân trang ──────────────────────────────────────────────────────────────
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
          acc.push(<Pagination.Item key={s} active={s === trang} onClick={() => onChuyenTrang(s)}>{s}</Pagination.Item>)
          return acc
        }, [])}
        <Pagination.Next disabled={trang === tongSoTrang} onClick={() => onChuyenTrang(trang + 1)}>Sau</Pagination.Next>
      </Pagination>
    </div>
  )
}

// ── Modal đổi vai trò ────────────────────────────────────────────────────────
const DoiVaiTroModal = ({ show, onHide, nguoiDung, onSaved }) => {
  const [vaiTro, setVaiTro] = useState('')
  const [dangLuu, setDangLuu] = useState(false)

  useEffect(() => {
    if (show) setVaiTro(nguoiDung?.vai_tro || 'khach_hang')
  }, [show, nguoiDung])

  const handleSave = async () => {
    setDangLuu(true)
    try {
      await API.put(`/nguoi-dung/${nguoiDung._id}/vai-tro`, { vai_tro: vaiTro })
      toast.success('Cập nhật vai trò thành công')
      onSaved?.(); onHide()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thất bại')
    } finally { setDangLuu(false) }
  }

  return (
    <Modal show={show} onHide={onHide} centered size="sm">
      <Modal.Header closeButton>
        <Modal.Title className="fs-5">Đổi vai trò</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="text-muted mb-3" style={{ fontSize: 13 }}>
          Người dùng: <strong>{nguoiDung?.ho_ten}</strong>
        </p>
        <Form.Select value={vaiTro} onChange={e => setVaiTro(e.target.value)}>
          <option value="khach_hang">Khách hàng</option>
          <option value="quan_ly">Quản lý</option>
          <option value="admin">Admin</option>
        </Form.Select>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={onHide} disabled={dangLuu}>Hủy</Button>
        <Button className="btn-fruit-primary" onClick={handleSave} disabled={dangLuu}>
          {dangLuu ? 'Đang lưu...' : 'Lưu'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

// ── Component chính ──────────────────────────────────────────────────────────
const UserManager = () => {
  const [danhSach,    setDanhSach]    = useState([])
  const [dangTai,     setDangTai]     = useState(true)
  const [trang,       setTrang]       = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,       setTotal]       = useState(0)
  const [thongKe,     setThongKe]     = useState({ tong: 0, khachHang: 0, quanLy: 0 })

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')

  const [showKhoa,       setShowKhoa]       = useState(false)
  const [ndChoKhoa,      setNdChoKhoa]      = useState(null)
  const [dangKhoa,       setDangKhoa]       = useState(false)
  const [showDoiVaiTro,  setShowDoiVaiTro]  = useState(false)
  const [ndDoiVaiTro,    setNdDoiVaiTro]    = useState(null)

  const debounceRef = useRef()
  const tabHienTai = TAB_LOC.find(t => t.key === tabDangChon)

  const taiDuLieu = useCallback(async (trangMoi = 1, tuKhoaMoi = tuKhoa) => {
    setDangTai(true)
    try {
      const res = await API.get('/nguoi-dung', {
        params: {
          trang:    trangMoi,
          gioi_han: GIOI_HAN,
          tim_kiem: tuKhoaMoi || undefined,
          vai_tro:  tabHienTai?.vai_tro || undefined,
        }
      })
      const { data, total: t } = res.data
      setDanhSach(data || [])
      setTotal(t || 0)
      setTongSoTrang(Math.ceil((t || 0) / GIOI_HAN) || 1)
      setTrang(trangMoi)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được danh sách người dùng')
    } finally { setDangTai(false) }
  }, [tuKhoa, tabDangChon, tabHienTai])

  const taiThongKe = useCallback(async () => {
    try {
      const [tatCa, khachHang, quanLy] = await Promise.all([
        API.get('/nguoi-dung', { params: { gioi_han: 1, trang: 1 } }),
        API.get('/nguoi-dung', { params: { gioi_han: 1, trang: 1, vai_tro: 'khach_hang' } }),
        API.get('/nguoi-dung', { params: { gioi_han: 1, trang: 1, vai_tro: 'quan_ly' } }),
      ])
      setThongKe({
        tong:      tatCa.data?.total || 0,
        khachHang: khachHang.data?.total || 0,
        quanLy:    quanLy.data?.total || 0,
      })
    } catch { /* bỏ qua */ }
  }, [])

  useEffect(() => { taiDuLieu(1); taiThongKe() }, [])
  useEffect(() => { taiDuLieu(1, tuKhoa) }, [tabDangChon])

  const handleTimKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => taiDuLieu(1, val), 400)
  }

  const chuyenTrang = (so) => taiDuLieu(so, tuKhoa)

  const khoaMoKhoa = async () => {
    if (!ndChoKhoa) return
    setDangKhoa(true)
    try {
      await API.put(`/nguoi-dung/${ndChoKhoa._id}/trang-thai`)
      toast.success(`Đã ${ndChoKhoa.trang_thai ? 'khóa' : 'mở khóa'} tài khoản`)
      setShowKhoa(false)
      taiDuLieu(trang)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thất bại')
    } finally { setDangKhoa(false) }
  }

  const anhDaiDien = (nd) => {
    const ten = nd.ho_ten || nd.ten || '?'
    return ten.charAt(0).toUpperCase()
  }

  return (
    <div className="admin-page">
      <AdminHeader searchValue={tuKhoa} onSearchChange={handleTimKiem} searchPlaceholder="Tìm theo tên, email..." />

      <div className="admin-page__body">
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Quản lý khách hàng</h1>
            <p className="admin-page__subtitle">Quản lý tài khoản và phân quyền người dùng.</p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="stat-cards">
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiGroup /></div>
            <div className="stat-card__value">{thongKe.tong}</div>
            <div className="stat-card__label">Tổng người dùng</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--orange"><BiUser /></div>
            <div className="stat-card__value">{thongKe.khachHang}</div>
            <div className="stat-card__label">Khách hàng</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiCheckCircle /></div>
            <div className="stat-card__value">{thongKe.quanLy}</div>
            <div className="stat-card__label">Quản lý / Admin</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--red"><BiBlock /></div>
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
                {total} người dùng • trang {trang}/{tongSoTrang}
              </span>
            </div>
            <div className="admin-panel__tools">
              <button className="admin-icon-btn" title="Lọc"><BiFilterAlt /></button>
              <button className="admin-icon-btn" title="Xuất"><BiDownload /></button>
            </div>
          </div>

          <Table responsive hover className="admin-table">
            <thead>
              <tr>
                <th>Người dùng</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Vai trò</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dangTai && <tr><td colSpan={7} className="text-center py-4 text-muted">Đang tải...</td></tr>}
              {!dangTai && danhSach.length === 0 && (
                <tr><td colSpan={7} className="text-center py-4 text-muted">Không có người dùng nào</td></tr>
              )}
              {!dangTai && danhSach.map(nd => {
                const vaiTro = VAI_TRO_CONFIG[nd.vai_tro] || { label: nd.vai_tro, bg: 'secondary' }
                return (
                  <tr key={nd._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {nd.anh_dai_dien
                          ? <img src={nd.anh_dai_dien} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                          : (
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%',
                              background: 'var(--color-primary)', color: '#fff',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontWeight: 700, fontSize: 14, flexShrink: 0,
                            }}>
                              {anhDaiDien(nd)}
                            </div>
                          )}
                        <div>
                          <div className="admin-table__name">{nd.ho_ten || nd.ten}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13 }}>{nd.email}</td>
                    <td style={{ fontSize: 13 }}>{nd.so_dien_thoai || nd.sdt || '—'}</td>
                    <td>
                      <Badge bg={vaiTro.bg} className="admin-badge">{vaiTro.label}</Badge>
                    </td>
                    <td>
                      <Badge bg={nd.trang_thai !== false ? 'success' : 'danger'} className="admin-badge">
                        {nd.trang_thai !== false ? 'Hoạt động' : 'Đã khóa'}
                      </Badge>
                    </td>
                    <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                      {nd.ngay_tao ? new Date(nd.ngay_tao).toLocaleDateString('vi-VN') : '—'}
                    </td>
                    <td className="text-end">
                      <Dropdown align="end">
                        <Dropdown.Toggle as="button" className="admin-icon-btn admin-icon-btn--plain">
                          <BiDotsVerticalRounded />
                        </Dropdown.Toggle>
                        <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} renderOnMount>
                          <Dropdown.Item onClick={() => { setNdDoiVaiTro(nd); setShowDoiVaiTro(true) }}>
                            <BiEdit className="me-2" /> Đổi vai trò
                          </Dropdown.Item>
                          <Dropdown.Item
                            className={nd.trang_thai !== false ? 'text-danger' : 'text-success'}
                            onClick={() => { setNdChoKhoa(nd); setShowKhoa(true) }}
                          >
                            {nd.trang_thai !== false
                              ? <><BiLockAlt className="me-2" /> Khóa tài khoản</>
                              : <><BiLockOpenAlt className="me-2" /> Mở khóa</>
                            }
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </Table>

          <PhanTrang trang={trang} tongSoTrang={tongSoTrang} onChuyenTrang={chuyenTrang} />
        </div>
      </div>

      <ConfirmModal
        show={showKhoa} onHide={() => setShowKhoa(false)}
        onConfirm={khoaMoKhoa} loading={dangKhoa}
        title={ndChoKhoa?.trang_thai !== false ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
        message={`Bạn có chắc chắn muốn ${ndChoKhoa?.trang_thai !== false ? 'khóa' : 'mở khóa'} tài khoản "${ndChoKhoa?.ho_ten || ndChoKhoa?.ten}"?`}
        confirmLabel={ndChoKhoa?.trang_thai !== false ? 'Khóa' : 'Mở khóa'}
        variant={ndChoKhoa?.trang_thai !== false ? 'danger' : 'success'}
      />

      <DoiVaiTroModal
        show={showDoiVaiTro}
        onHide={() => setShowDoiVaiTro(false)}
        nguoiDung={ndDoiVaiTro}
        onSaved={() => { taiDuLieu(trang); taiThongKe() }}
      />
    </div>
  )
}

export default UserManager