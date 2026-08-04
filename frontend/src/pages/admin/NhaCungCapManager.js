import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge, Table, Pagination, Dropdown, Modal, Form, Button, Row, Col } from 'react-bootstrap'
import toast from 'react-hot-toast'
import {
  BiPlus, BiStore, BiCheckCircle, BiBlock, BiDotsVerticalRounded,
  BiEdit, BiTrash, BiDownload, BiFilterAlt, BiPhone, BiEnvelope, BiUser,
} from 'react-icons/bi'

import AdminHeader from '../../components/layout/AdminHeader'
import ConfirmModal from '../../components/admin/ConfirmModal'
import API from '../../services/api'

// ─── Hằng số ─────────────────────────────────────────────────────────────────
const GIOI_HAN = 5

const TAB_LOC = [
  { key: 'tat_ca',    label: 'Tất cả',         trang_thai: ''      },
  { key: 'hoat_dong', label: 'Đang hợp tác',   trang_thai: 'true'  },
  { key: 'tam_ngung', label: 'Tạm ngừng',       trang_thai: 'false' },
]

const FORM_INIT = {
  ten_NCC: '', nguoi_dai_dien: '', sdt: '',
  email: '', dia_chi: '', trang_thai: true,
}

// ─── Phân trang ──────────────────────────────────────────────────────────────
const PhanTrang = ({ trang, tongSoTrang, onChuyenTrang }) => {
  if (tongSoTrang <= 1) return null
  const soTrang = Array.from({ length: tongSoTrang }, (_, i) => i + 1)
    .filter(s => s === 1 || s === tongSoTrang || Math.abs(s - trang) <= 1)
  return (
    <div className="admin-panel__pagination">
      <Pagination>
        <Pagination.Prev disabled={trang === 1} onClick={() => onChuyenTrang(trang - 1)}>Trước</Pagination.Prev>
        {soTrang.reduce((acc, s, i, arr) => {
          if (i > 0 && s - arr[i - 1] > 1)
            acc.push(<Pagination.Ellipsis key={`e${i}`} disabled />)
          acc.push(
            <Pagination.Item key={s} active={s === trang} onClick={() => onChuyenTrang(s)}>
              {s}
            </Pagination.Item>
          )
          return acc
        }, [])}
        <Pagination.Next disabled={trang === tongSoTrang} onClick={() => onChuyenTrang(trang + 1)}>Sau</Pagination.Next>
      </Pagination>
    </div>
  )
}

// ─── Modal thêm / sửa ────────────────────────────────────────────────────────
const NhaCungCapFormModal = ({ show, onHide, nhaCungCap, onSaved }) => {
  const [form,     setForm]     = useState(FORM_INIT)
  const [loi,      setLoi]      = useState('')
  const [dangLuu,  setDangLuu]  = useState(false)
  const dangSua = Boolean(nhaCungCap?._id)

  useEffect(() => {
    if (!show) return
    setLoi('')
    setForm(dangSua ? {
      ten_NCC:        nhaCungCap.ten_NCC        || '',
      nguoi_dai_dien: nhaCungCap.nguoi_dai_dien || '',
      sdt:            nhaCungCap.sdt            || '',
      email:          nhaCungCap.email          || '',
      dia_chi:        nhaCungCap.dia_chi        || '',
      trang_thai:     nhaCungCap.trang_thai     ?? true,
    } : FORM_INIT)
  }, [show, nhaCungCap, dangSua])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const SDT_REGEX = /^0[35789][0-9]{8}$/
  const EMAIL_REGEX = /^\S+@\S+\.\S+$/

  const handleSubmit = async (e) => {
    e.preventDefault()
    const sdt = form.sdt.trim()
    const email = form.email.trim()

    if (!form.ten_NCC.trim())        { setLoi('Vui lòng nhập tên nhà cung cấp'); return }
    if (!form.nguoi_dai_dien.trim()) { setLoi('Vui lòng nhập người đại diện');   return }
    if (!sdt)                        { setLoi('Vui lòng nhập số điện thoại');    return }
    if (!SDT_REGEX.test(sdt.replace(/[\s.-]/g, ''))) {
      setLoi('Số điện thoại không hợp lệ (phải đủ 10 số, bắt đầu bằng 0)'); return
    }
    if (email && !EMAIL_REGEX.test(email)) {
      setLoi('Email không hợp lệ'); return
    }

    const payload = { ...form, sdt: sdt.replace(/[\s.-]/g, ''), email }

    setDangLuu(true); setLoi('')
    try {
      if (dangSua) {
        await API.put(`/nha-cung-cap/${nhaCungCap._id}`, payload)
        toast.success('Cập nhật nhà cung cấp thành công')
      } else {
        await API.post('/nha-cung-cap', payload)
        toast.success('Thêm nhà cung cấp thành công')
      }
      onSaved?.(); onHide()
    } catch (err) {
      const msg = err?.response?.data?.message || 'Có lỗi xảy ra'
      setLoi(msg); toast.error(msg)
    } finally { setDangLuu(false) }
  }

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <div>
            <Modal.Title>{dangSua ? 'Chỉnh sửa nhà cung cấp' : 'Thêm nhà cung cấp mới'}</Modal.Title>
            <small className="text-muted">Nhập thông tin liên hệ nhà cung cấp trái cây</small>
          </div>
        </Modal.Header>

        <Modal.Body>
          {loi && <div className="alert alert-danger py-2 mb-3">{loi}</div>}

          <Row className="mb-3">
            <Col sm={12}>
              <Form.Label>
                Tên nhà cung cấp <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                name="ten_NCC" value={form.ten_NCC} onChange={handleChange}
                placeholder="VD: Vườn Trái Cây Mekong" autoFocus
              />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col sm={6}>
              <Form.Label>
                Người đại diện <span className="text-danger">*</span>
              </Form.Label>
              <div className="input-group">
                <span className="input-group-text"><BiUser /></span>
                <Form.Control
                  name="nguoi_dai_dien" value={form.nguoi_dai_dien}
                  onChange={handleChange} placeholder="Họ và tên người đại diện"
                />
              </div>
            </Col>
            <Col sm={6}>
              <Form.Label>
                Số điện thoại <span className="text-danger">*</span>
              </Form.Label>
              <div className="input-group">
                <span className="input-group-text"><BiPhone /></span>
                <Form.Control
                  name="sdt" value={form.sdt} onChange={handleChange}
                  placeholder="0912 345 678"
                />
              </div>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col sm={6}>
              <Form.Label>Email liên hệ</Form.Label>
              <div className="input-group">
                <span className="input-group-text"><BiEnvelope /></span>
                <Form.Control
                  type="email" name="email" value={form.email}
                  onChange={handleChange} placeholder="ncc@example.com"
                />
              </div>
            </Col>
            <Col sm={6}>
              <Form.Label>Địa chỉ</Form.Label>
              <Form.Control
                name="dia_chi" value={form.dia_chi} onChange={handleChange}
                placeholder="Số nhà, đường, tỉnh/thành phố"
              />
            </Col>
          </Row>

          <Form.Check
            type="switch" id="sw_trang_thai_ncc" name="trang_thai"
            label="Đang hợp tác" checked={form.trang_thai} onChange={handleChange}
          />
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={onHide} disabled={dangLuu}>Hủy</Button>
          <Button type="submit" className="btn-fruit-primary" disabled={dangLuu}>
            {dangLuu ? 'Đang lưu...' : dangSua ? 'Lưu thay đổi' : 'Thêm nhà cung cấp'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

// ─── Modal xem chi tiết ──────────────────────────────────────────────────────
const ChiTietModal = ({ show, onHide, nhaCungCap }) => {
  if (!nhaCungCap) return null
  const rows = [
    { label: 'Tên nhà cung cấp',  value: nhaCungCap.ten_NCC },
    { label: 'Người đại diện',    value: nhaCungCap.nguoi_dai_dien },
    { label: 'Số điện thoại',     value: nhaCungCap.sdt },
    { label: 'Email',             value: nhaCungCap.email || '—' },
    { label: 'Địa chỉ',          value: nhaCungCap.dia_chi || '—' },
    {
      label: 'Trạng thái',
      value: (
        <Badge bg={nhaCungCap.trang_thai ? 'success' : 'secondary'} className="admin-badge">
          {nhaCungCap.trang_thai ? 'Đang hợp tác' : 'Tạm ngừng'}
        </Badge>
      ),
    },
    {
      label: 'Ngày thêm',
      value: nhaCungCap.ngay_tao
        ? new Date(nhaCungCap.ngay_tao).toLocaleDateString('vi-VN')
        : '—',
    },
  ]
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Chi tiết nhà cung cấp</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* Avatar chữ cái đầu */}
        <div className="text-center mb-4">
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--color-primary)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 26, margin: '0 auto 10px',
          }}>
            {nhaCungCap.ten_NCC?.charAt(0).toUpperCase()}
          </div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{nhaCungCap.ten_NCC}</div>
        </div>

        <table className="table table-sm" style={{ fontSize: 14 }}>
          <tbody>
            {rows.map(r => (
              <tr key={r.label}>
                <td className="text-muted" style={{ width: 160, paddingLeft: 0 }}>{r.label}</td>
                <td style={{ fontWeight: 500 }}>{r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={onHide}>Đóng</Button>
      </Modal.Footer>
    </Modal>
  )
}

// ─── Component chính ──────────────────────────────────────────────────────────
const NhaCungCapManager = () => {
  const [danhSach,    setDanhSach]    = useState([])
  const [dangTai,     setDangTai]     = useState(true)
  const [trang,       setTrang]       = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,       setTotal]       = useState(0)
  const [thongKe,     setThongKe]     = useState({ tong: 0, hoatDong: 0, tamNgung: 0 })

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')

  const [showForm,    setShowForm]    = useState(false)
  const [nccDangSua,  setNccDangSua]  = useState(null)
  const [showXoa,     setShowXoa]     = useState(false)
  const [nccChoXoa,   setNccChoXoa]   = useState(null)
  const [dangXoa,     setDangXoa]     = useState(false)
  const [showChiTiet, setShowChiTiet] = useState(false)
  const [nccXemCT,    setNccXemCT]    = useState(null)

  const debounceRef  = useRef()
  // Dùng ref để taiDuLieu luôn đọc được state mới nhất
  const tuKhoaRef    = useRef(tuKhoa)
  const tabRef       = useRef(tabDangChon)
  tuKhoaRef.current  = tuKhoa
  tabRef.current     = tabDangChon

  // ── Tải dữ liệu ─────────────────────────────────────────────────────────
  const taiDuLieu = async (trangMoi = 1, tuKhoaMoi) => {
    const tk  = tuKhoaMoi !== undefined ? tuKhoaMoi : tuKhoaRef.current
    const tab = tabRef.current
    const tabHienTai = TAB_LOC.find(t => t.key === tab)

    setDangTai(true)
    try {
      const params = {
        trang,
        gioi_han: GIOI_HAN,
        tat_ca:   'true',
        tim_kiem: tk || undefined,
      }
      if (tabHienTai?.trang_thai !== '') {
        params.trang_thai = tabHienTai?.trang_thai
      }

      // Backend nhaCungCapController hỗ trợ: tat_ca, tim_kiem, trang_thai
      // Hiện tại chưa có pagination server-side → lấy hết rồi slice client-side
      const res = await API.get('/nha-cung-cap', { params: { tat_ca: 'true', tim_kiem: tk || undefined } })
      const tatCa = res.data?.data || []

      // Lọc theo tab trạng thái
      const loc = tabHienTai?.trang_thai === ''
        ? tatCa
        : tatCa.filter(n => String(n.trang_thai) === tabHienTai?.trang_thai)

      // Phân trang client-side (vì backend NhaCungCap chưa có pagination)
      const tongTrang = Math.max(1, Math.ceil(loc.length / GIOI_HAN))
      const trangThuc = Math.min(trangMoi, tongTrang)
      const start     = (trangThuc - 1) * GIOI_HAN
      const hienThi   = loc.slice(start, start + GIOI_HAN)

      setDanhSach(hienThi)
      setTotal(loc.length)
      setTongSoTrang(tongTrang)
      setTrang(trangThuc)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được nhà cung cấp')
    } finally {
      setDangTai(false)
    }
  }

  // Thống kê tổng quan
  const taiThongKe = async () => {
    try {
      const res = await API.get('/nha-cung-cap', { params: { tat_ca: 'true' } })
      const tatCa = res.data?.data || []
      setThongKe({
        tong:     tatCa.length,
        hoatDong: tatCa.filter(n => n.trang_thai).length,
        tamNgung: tatCa.filter(n => !n.trang_thai).length,
      })
    } catch { /* bỏ qua */ }
  }

  useEffect(() => { taiDuLieu(1); taiThongKe() }, [])
  useEffect(() => { taiDuLieu(1) }, [tabDangChon])

  const handleTimKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => taiDuLieu(1, val), 400)
  }

  const chuyenTrang = (so) => taiDuLieu(so)

  // ── Hành động ────────────────────────────────────────────────────────────
  const xacNhanXoa = async () => {
    if (!nccChoXoa) return
    setDangXoa(true)
    try {
      await API.delete(`/nha-cung-cap/${nccChoXoa._id}`)
      toast.success('Đã tạm ngừng nhà cung cấp')
      setShowXoa(false)
      await Promise.all([taiDuLieu(trang), taiThongKe()])
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thất bại')
    } finally { setDangXoa(false) }
  }

  const handleSaved = async () => {
    await Promise.all([taiDuLieu(trang), taiThongKe()])
  }

  const chuCai = (ncc) => (ncc.ten_NCC || '?').charAt(0).toUpperCase()

  return (
    <div className="admin-page">
      <AdminHeader
        searchValue={tuKhoa}
        onSearchChange={handleTimKiem}
        searchPlaceholder="Tìm tên, người đại diện..."
      />

      <div className="admin-page__body">
        {/* Tiêu đề */}
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Quản lý nhà cung cấp</h1>
            <p className="admin-page__subtitle">
              Quản lý danh sách đối tác cung cấp trái cây cho cửa hàng.
            </p>
          </div>
          <button className="btn-fruit-primary" onClick={() => { setNccDangSua(null); setShowForm(true) }}>
            <BiPlus /> Thêm nhà cung cấp
          </button>
        </div>

        {/* Stat cards */}
        <div className="stat-cards">
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiStore /></div>
            <div className="stat-card__value">{thongKe.tong}</div>
            <div className="stat-card__label">Tổng nhà cung cấp</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiCheckCircle /></div>
            <div className="stat-card__value">{thongKe.hoatDong}</div>
            <div className="stat-card__label">Đang hợp tác</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--red"><BiBlock /></div>
            <div className="stat-card__value">{thongKe.tamNgung}</div>
            <div className="stat-card__label">Tạm ngừng</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--orange"><BiStore /></div>
            <div className="stat-card__value">{total}</div>
            <div className="stat-card__label">Kết quả hiện tại</div>
          </div>
        </div>

        {/* Bảng */}
        <div className="admin-panel">
          <div className="admin-panel__toolbar">
            <div className="admin-tabs">
              {TAB_LOC.map(tab => (
                <button
                  key={tab.key}
                  className={'admin-tabs__btn' + (tabDangChon === tab.key ? ' admin-tabs__btn--active' : '')}
                  onClick={() => setTabDangChon(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
              <span className="admin-panel__count">
                {total} nhà cung cấp • trang {trang}/{tongSoTrang}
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
                <th>Nhà cung cấp</th>
                <th>Người đại diện</th>
                <th>Liên hệ</th>
                <th>Địa chỉ</th>
                <th>Trạng thái</th>
                <th>Ngày thêm</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dangTai && (
                <tr><td colSpan={7} className="text-center py-4 text-muted">Đang tải...</td></tr>
              )}
              {!dangTai && danhSach.length === 0 && (
                <tr><td colSpan={7} className="text-center py-4 text-muted">Không có nhà cung cấp nào</td></tr>
              )}
              {!dangTai && danhSach.map(ncc => (
                <tr key={ncc._id}>
                  {/* Tên + avatar chữ cái */}
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div style={{
                        width: 38, height: 38, borderRadius: '50%',
                        background: 'var(--color-primary)', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: 15, flexShrink: 0,
                      }}>
                        {chuCai(ncc)}
                      </div>
                      <div>
                        <div className="admin-table__name">{ncc.ten_NCC}</div>
                      </div>
                    </div>
                  </td>

                  {/* Người đại diện */}
                  <td style={{ fontSize: 13 }}>{ncc.nguoi_dai_dien}</td>

                  {/* Liên hệ */}
                  <td style={{ fontSize: 13 }}>
                    <div className="d-flex align-items-center gap-1">
                      <BiPhone size={13} className="text-muted" />
                      {ncc.sdt}
                    </div>
                    {ncc.email && (
                      <div className="d-flex align-items-center gap-1 text-muted" style={{ fontSize: 12 }}>
                        <BiEnvelope size={12} />
                        {ncc.email}
                      </div>
                    )}
                  </td>

                  {/* Địa chỉ */}
                  <td>
                    <div className="admin-table__desc">{ncc.dia_chi || '—'}</div>
                  </td>

                  {/* Trạng thái */}
                  <td>
                    <Badge
                      bg={ncc.trang_thai ? 'success' : 'secondary'}
                      className="admin-badge"
                    >
                      {ncc.trang_thai ? 'Đang hợp tác' : 'Tạm ngừng'}
                    </Badge>
                  </td>

                  {/* Ngày thêm */}
                  <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                    {ncc.ngay_tao
                      ? new Date(ncc.ngay_tao).toLocaleDateString('vi-VN')
                      : '—'}
                  </td>

                  {/* Thao tác */}
                  <td className="text-end">
                    <Dropdown align="end">
                      <Dropdown.Toggle as="button" className="admin-icon-btn admin-icon-btn--plain">
                        <BiDotsVerticalRounded />
                      </Dropdown.Toggle>
                      <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} renderOnMount>
                        <Dropdown.Item onClick={() => { setNccXemCT(ncc); setShowChiTiet(true) }}>
                          <BiStore className="me-2" /> Xem chi tiết
                        </Dropdown.Item>
                        <Dropdown.Item onClick={() => { setNccDangSua(ncc); setShowForm(true) }}>
                          <BiEdit className="me-2" /> Chỉnh sửa
                        </Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item
                          className="text-danger"
                          onClick={() => { setNccChoXoa(ncc); setShowXoa(true) }}
                        >
                          <BiTrash className="me-2" /> Tạm ngừng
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

      {/* Modals */}
      <NhaCungCapFormModal
        show={showForm}
        onHide={() => setShowForm(false)}
        nhaCungCap={nccDangSua}
        onSaved={handleSaved}
      />

      <ChiTietModal
        show={showChiTiet}
        onHide={() => { setShowChiTiet(false); setNccXemCT(null) }}
        nhaCungCap={nccXemCT}
      />

      <ConfirmModal
        show={showXoa}
        onHide={() => setShowXoa(false)}
        onConfirm={xacNhanXoa}
        loading={dangXoa}
        title="Tạm ngừng nhà cung cấp"
        message={`Nhà cung cấp "${nccChoXoa?.ten_NCC || ''}" sẽ bị ẩn khỏi hệ thống. Bạn có chắc chắn?`}
        confirmLabel="Tạm ngừng"
      />
    </div>
  )
}

export default NhaCungCapManager