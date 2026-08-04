import { useEffect, useRef, useState } from 'react'
import { Badge, Table, Pagination, Dropdown, Modal, Form, Button, Row, Col } from 'react-bootstrap'
import toast from 'react-hot-toast'
import {
  BiPlus, BiGift, BiCheckCircle, BiBlock, BiDotsVerticalRounded,
  BiEdit, BiTrash, BiDownload, BiFilterAlt, BiCopy, BiCalendar, BiGroup,
} from 'react-icons/bi'

import AdminHeader from '../../components/layout/AdminHeader'
import ConfirmModal from '../../components/admin/ConfirmModal'
import API from '../../services/api'

// ─── Hằng số ─────────────────────────────────────────────────────────────────
const GIOI_HAN = 6

const TAB_LOC = [
  { key: 'tat_ca',       label: 'Tất cả' },
  { key: 'dang_ap_dung', label: 'Đang áp dụng' },
  { key: 'sap_dien_ra',  label: 'Sắp diễn ra' },
  { key: 'het_han',      label: 'Hết hạn' },
  { key: 'tam_ngung',    label: 'Tạm ngừng' },
]

const FORM_INIT = {
  ten_KM: '', mo_ta: '', ma_giam_gia: '', loai_giam: 'phan_tram',
  gia_tri_giam: '', don_hang_toi_thieu: '', giam_toi_da: '',
  gioi_han_luot_dung: 100, ngay_bat_dau: '', ngay_ket_thuc: '', trang_thai: true,
}

// ─── Trạng thái hiển thị (tính từ ngày + trang_thai) ────────────────────────
const trangThaiHienThi = (km) => {
  if (!km.trang_thai) return 'tam_ngung'
  const now = new Date()
  const batDau = new Date(km.ngay_bat_dau)
  const ketThuc = new Date(km.ngay_ket_thuc)
  if (now < batDau) return 'sap_dien_ra'
  if (now > ketThuc) return 'het_han'
  return 'dang_ap_dung'
}

const BADGE_TRANG_THAI = {
  dang_ap_dung: { label: 'Đang áp dụng', bg: 'success' },
  sap_dien_ra:  { label: 'Sắp diễn ra',  bg: 'info' },
  het_han:      { label: 'Hết hạn',      bg: 'dark' },
  tam_ngung:    { label: 'Tạm ngừng',    bg: 'secondary' },
}

const formatTien = (so) => `${Number(so || 0).toLocaleString('vi-VN')}đ`
const formatNgay = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—'

const giaTriHienThi = (km) => {
  if (km.loai_giam === 'freeship') {
    return km.giam_toi_da > 0 ? `Miễn tối đa ${formatTien(km.giam_toi_da)}` : 'Miễn phí ship'
  }
  return km.loai_giam === 'phan_tram' ? `${km.gia_tri_giam}%` : formatTien(km.gia_tri_giam)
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
const MA_REGEX = /^[A-Z0-9_-]{3,20}$/

const KhuyenMaiFormModal = ({ show, onHide, khuyenMai, onSaved }) => {
  const [form,     setForm]     = useState(FORM_INIT)
  const [loi,      setLoi]      = useState('')
  const [dangLuu,  setDangLuu]  = useState(false)
  const dangSua = Boolean(khuyenMai?._id)

  useEffect(() => {
    if (!show) return
    setLoi('')
    setForm(dangSua ? {
      ten_KM:              khuyenMai.ten_KM              || '',
      mo_ta:                khuyenMai.mo_ta                || '',
      ma_giam_gia:          khuyenMai.ma_giam_gia          || '',
      loai_giam:            khuyenMai.loai_giam            || 'phan_tram',
      gia_tri_giam:         khuyenMai.gia_tri_giam         ?? '',
      don_hang_toi_thieu:   khuyenMai.don_hang_toi_thieu   ?? '',
      giam_toi_da:          khuyenMai.giam_toi_da          ?? '',
      gioi_han_luot_dung:   khuyenMai.gioi_han_luot_dung   ?? 100,
      ngay_bat_dau:         khuyenMai.ngay_bat_dau  ? khuyenMai.ngay_bat_dau.slice(0, 10)  : '',
      ngay_ket_thuc:        khuyenMai.ngay_ket_thuc ? khuyenMai.ngay_ket_thuc.slice(0, 10) : '',
      trang_thai:           khuyenMai.trang_thai ?? true,
    } : FORM_INIT)
  }, [show, khuyenMai, dangSua])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({
      ...prev,
      [name]: name === 'ma_giam_gia'
        ? value.toUpperCase().replace(/\s/g, '')
        : type === 'checkbox' ? checked : value,
      // Đổi sang freeship -> ô "Giá trị giảm" bị khóa, xóa luôn giá trị cũ cho khỏi gây hiểu nhầm
      ...(name === 'loai_giam' && value === 'freeship' ? { gia_tri_giam: 0 } : {}),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const giaTri = Number(form.gia_tri_giam)
    const gioiHan = Number(form.gioi_han_luot_dung)

    if (!form.ten_KM.trim())         { setLoi('Vui lòng nhập tên khuyến mãi'); return }
    if (!form.ma_giam_gia.trim())    { setLoi('Vui lòng nhập mã giảm giá'); return }
    if (!MA_REGEX.test(form.ma_giam_gia)) {
      setLoi('Mã giảm giá chỉ gồm chữ in hoa, số, gạch ngang, dài 3-20 ký tự'); return
    }
    if (form.loai_giam !== 'freeship' && (!form.gia_tri_giam || giaTri <= 0)) {
      setLoi('Vui lòng nhập giá trị giảm hợp lệ'); return
    }
    if (form.loai_giam === 'phan_tram' && giaTri > 100) {
      setLoi('Giảm theo % không được vượt quá 100%'); return
    }
    if (!form.ngay_bat_dau || !form.ngay_ket_thuc) { setLoi('Vui lòng chọn thời gian áp dụng'); return }
    if (new Date(form.ngay_ket_thuc) <= new Date(form.ngay_bat_dau)) {
      setLoi('Ngày kết thúc phải sau ngày bắt đầu'); return
    }
    if (!gioiHan || gioiHan < 1) { setLoi('Giới hạn lượt dùng phải lớn hơn 0'); return }

    const payload = {
      ...form,
      // freeship không dùng gia_tri_giam -> luôn gửi 0 dù input có bị giữ giá trị cũ từ trước khi đổi loại
      gia_tri_giam:       form.loai_giam === 'freeship' ? 0 : giaTri,
      don_hang_toi_thieu: Number(form.don_hang_toi_thieu) || 0,
      giam_toi_da:        Number(form.giam_toi_da) || 0,
      gioi_han_luot_dung: gioiHan,
    }

    setDangLuu(true); setLoi('')
    try {
      if (dangSua) {
        await API.put(`/khuyen-mai/${khuyenMai._id}`, payload)
        toast.success('Cập nhật khuyến mãi thành công')
      } else {
        await API.post('/khuyen-mai', payload)
        toast.success('Thêm khuyến mãi thành công')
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
            <Modal.Title>{dangSua ? 'Chỉnh sửa khuyến mãi' : 'Thêm khuyến mãi mới'}</Modal.Title>
            <small className="text-muted">Thiết lập mã giảm giá áp dụng cho đơn hàng</small>
          </div>
        </Modal.Header>

        <Modal.Body>
          {loi && <div className="alert alert-danger py-2 mb-3">{loi}</div>}

          <Row className="mb-3">
            <Col sm={8}>
              <Form.Label>Tên khuyến mãi <span className="text-danger">*</span></Form.Label>
              <Form.Control
                name="ten_KM" value={form.ten_KM} onChange={handleChange}
                placeholder="VD: Khuyến mãi mừng khai trương" autoFocus
              />
            </Col>
            <Col sm={4}>
              <Form.Label>Mã giảm giá <span className="text-danger">*</span></Form.Label>
              <Form.Control
                name="ma_giam_gia" value={form.ma_giam_gia} onChange={handleChange}
                placeholder="VD: FRUIT10" style={{ textTransform: 'uppercase' }}
              />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col sm={12}>
              <Form.Label>Mô tả</Form.Label>
              <Form.Control
                as="textarea" rows={2} name="mo_ta" value={form.mo_ta}
                onChange={handleChange} placeholder="Điều kiện, đối tượng áp dụng..."
              />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col sm={4}>
              <Form.Label>Loại giảm <span className="text-danger">*</span></Form.Label>
              <Form.Select name="loai_giam" value={form.loai_giam} onChange={handleChange}>
                <option value="phan_tram">Theo phần trăm (%)</option>
                <option value="tien_mat">Số tiền cố định (đ)</option>
                <option value="freeship">Miễn phí vận chuyển</option>
              </Form.Select>
            </Col>
            <Col sm={4}>
              <Form.Label>
                Giá trị giảm {form.loai_giam !== 'freeship' && <span className="text-danger">*</span>}
                {form.loai_giam !== 'freeship' && (
                  <span className="text-muted"> ({form.loai_giam === 'phan_tram' ? '%' : 'đ'})</span>
                )}
              </Form.Label>
              <Form.Control
                type="number" min={0} name="gia_tri_giam" value={form.gia_tri_giam}
                onChange={handleChange}
                placeholder={form.loai_giam === 'phan_tram' ? 'VD: 10' : form.loai_giam === 'tien_mat' ? 'VD: 20000' : 'Không áp dụng'}
                disabled={form.loai_giam === 'freeship'}
              />
            </Col>
            <Col sm={4}>
              <Form.Label>{form.loai_giam === 'freeship' ? 'Miễn tối đa (đ)' : 'Giảm tối đa (đ)'}</Form.Label>
              <Form.Control
                type="number" min={0} name="giam_toi_da" value={form.giam_toi_da}
                onChange={handleChange}
                placeholder={form.loai_giam === 'freeship' ? '0 = miễn toàn bộ phí ship' : '0 = không giới hạn'}
                disabled={form.loai_giam === 'tien_mat'}
              />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col sm={4}>
              <Form.Label>Đơn hàng tối thiểu (đ)</Form.Label>
              <Form.Control
                type="number" min={0} name="don_hang_toi_thieu" value={form.don_hang_toi_thieu}
                onChange={handleChange} placeholder="0 = không yêu cầu"
              />
            </Col>
            <Col sm={4}>
              <Form.Label>Giới hạn lượt dùng <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="number" min={1} name="gioi_han_luot_dung" value={form.gioi_han_luot_dung}
                onChange={handleChange}
              />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col sm={6}>
              <Form.Label>Ngày bắt đầu <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="date" name="ngay_bat_dau" value={form.ngay_bat_dau} onChange={handleChange}
              />
            </Col>
            <Col sm={6}>
              <Form.Label>Ngày kết thúc <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="date" name="ngay_ket_thuc" value={form.ngay_ket_thuc} onChange={handleChange}
              />
            </Col>
          </Row>

          <Form.Check
            type="switch" id="sw_trang_thai_km" name="trang_thai"
            label="Kích hoạt khuyến mãi" checked={form.trang_thai} onChange={handleChange}
          />
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={onHide} disabled={dangLuu}>Hủy</Button>
          <Button type="submit" className="btn-fruit-primary" disabled={dangLuu}>
            {dangLuu ? 'Đang lưu...' : dangSua ? 'Lưu thay đổi' : 'Thêm khuyến mãi'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

// ─── Modal xem chi tiết ──────────────────────────────────────────────────────
const ChiTietModal = ({ show, onHide, khuyenMai }) => {
  if (!khuyenMai) return null
  const tt = BADGE_TRANG_THAI[trangThaiHienThi(khuyenMai)]
  const rows = [
    { label: 'Tên khuyến mãi',    value: khuyenMai.ten_KM },
    { label: 'Mô tả',             value: khuyenMai.mo_ta || '—' },
    { label: 'Mã giảm giá',       value: <code>{khuyenMai.ma_giam_gia}</code> },
    { label: 'Loại giảm',         value: khuyenMai.loai_giam === 'phan_tram' ? 'Theo phần trăm' : khuyenMai.loai_giam === 'freeship' ? 'Miễn phí vận chuyển' : 'Số tiền cố định' },
    { label: 'Giá trị giảm',      value: giaTriHienThi(khuyenMai) },
    { label: 'Giảm tối đa',       value: khuyenMai.giam_toi_da ? formatTien(khuyenMai.giam_toi_da) : 'Không giới hạn' },
    { label: 'Đơn hàng tối thiểu', value: formatTien(khuyenMai.don_hang_toi_thieu) },
    { label: 'Lượt sử dụng',      value: `${khuyenMai.da_su_dung || 0} / ${khuyenMai.gioi_han_luot_dung}` },
    { label: 'Thời gian áp dụng', value: `${formatNgay(khuyenMai.ngay_bat_dau)} — ${formatNgay(khuyenMai.ngay_ket_thuc)}` },
    { label: 'Trạng thái', value: <Badge bg={tt.bg} className="admin-badge">{tt.label}</Badge> },
  ]
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Chi tiết khuyến mãi</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="text-center mb-4">
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--color-primary)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, margin: '0 auto 10px',
          }}>
            <BiGift />
          </div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{khuyenMai.ten_KM}</div>
        </div>

        <table className="table table-sm" style={{ fontSize: 14 }}>
          <tbody>
            {rows.map(r => (
              <tr key={r.label}>
                <td className="text-muted" style={{ width: 170, paddingLeft: 0 }}>{r.label}</td>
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
const KhuyenMaiManager = () => {
  const [danhSachGoc, setDanhSachGoc] = useState([])   // toàn bộ dữ liệu tải từ server
  const [danhSach,    setDanhSach]    = useState([])   // sau khi lọc + phân trang
  const [dangTai,     setDangTai]     = useState(true)
  const [trang,       setTrang]       = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,       setTotal]       = useState(0)

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')

  const [showForm,    setShowForm]    = useState(false)
  const [kmDangSua,   setKmDangSua]   = useState(null)
  const [showXoa,     setShowXoa]     = useState(false)
  const [kmChoXoa,    setKmChoXoa]    = useState(null)
  const [dangXoa,     setDangXoa]     = useState(false)
  const [showChiTiet, setShowChiTiet] = useState(false)
  const [kmXemCT,     setKmXemCT]     = useState(null)

  const debounceRef = useRef()

  // ── Tải dữ liệu ─────────────────────────────────────────────────────────
  const taiDuLieu = async () => {
    setDangTai(true)
    try {
      const res = await API.get('/khuyen-mai', { params: { tat_ca: 'true' } })
      setDanhSachGoc(res.data?.data || [])
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được danh sách khuyến mãi')
    } finally {
      setDangTai(false)
    }
  }

  useEffect(() => { taiDuLieu() }, [])

  // ── Lọc theo tab + tìm kiếm + phân trang (client-side) ──────────────────
  useEffect(() => {
    let loc = danhSachGoc
    if (tabDangChon !== 'tat_ca') {
      loc = loc.filter(km => trangThaiHienThi(km) === tabDangChon)
    }
    if (tuKhoa.trim()) {
      const tk = tuKhoa.trim().toLowerCase()
      loc = loc.filter(km =>
        km.ten_KM?.toLowerCase().includes(tk) ||
        km.ma_giam_gia?.toLowerCase().includes(tk)
      )
    }
    const tongTrang = Math.max(1, Math.ceil(loc.length / GIOI_HAN))
    const trangThuc = Math.min(trang, tongTrang)
    const start = (trangThuc - 1) * GIOI_HAN
    setDanhSach(loc.slice(start, start + GIOI_HAN))
    setTotal(loc.length)
    setTongSoTrang(tongTrang)
    if (trangThuc !== trang) setTrang(trangThuc)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [danhSachGoc, tabDangChon, tuKhoa, trang])

  const handleTimKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setTrang(1), 300)
  }

  const doiTab = (key) => { setTabDangChon(key); setTrang(1) }

  // ── Hành động ────────────────────────────────────────────────────────────
  const xacNhanXoa = async () => {
    if (!kmChoXoa) return
    setDangXoa(true)
    try {
      await API.delete(`/khuyen-mai/${kmChoXoa._id}`)
      toast.success('Đã tạm ngừng khuyến mãi')
      setShowXoa(false)
      await taiDuLieu()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thất bại')
    } finally { setDangXoa(false) }
  }

  const saoChepMa = async (ma) => {
    try {
      await navigator.clipboard.writeText(ma)
      toast.success(`Đã sao chép mã "${ma}"`)
    } catch {
      toast.error('Không thể sao chép')
    }
  }

  const thongKe = {
    tong:      danhSachGoc.length,
    apDung:    danhSachGoc.filter(km => trangThaiHienThi(km) === 'dang_ap_dung').length,
    ngungHan:  danhSachGoc.filter(km => ['het_han', 'tam_ngung'].includes(trangThaiHienThi(km))).length,
    luotDung:  danhSachGoc.reduce((sum, km) => sum + (km.da_su_dung || 0), 0),
  }

  return (
    <div className="admin-page">
      <AdminHeader
        searchValue={tuKhoa}
        onSearchChange={handleTimKiem}
        searchPlaceholder="Tìm tên, mã giảm giá..."
      />

      <div className="admin-page__body">
        {/* Tiêu đề */}
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Quản lý khuyến mãi</h1>
            <p className="admin-page__subtitle">
              Tạo và quản lý mã giảm giá áp dụng cho đơn hàng.
            </p>
          </div>
          <button className="btn-fruit-primary" onClick={() => { setKmDangSua(null); setShowForm(true) }}>
            <BiPlus /> Thêm khuyến mãi
          </button>
        </div>

        {/* Stat cards */}
        <div className="stat-cards">
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiGift /></div>
            <div className="stat-card__value">{thongKe.tong}</div>
            <div className="stat-card__label">Tổng khuyến mãi</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green"><BiCheckCircle /></div>
            <div className="stat-card__value">{thongKe.apDung}</div>
            <div className="stat-card__label">Đang áp dụng</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--red"><BiBlock /></div>
            <div className="stat-card__value">{thongKe.ngungHan}</div>
            <div className="stat-card__label">Hết hạn / tạm ngừng</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--blue"><BiGroup /></div>
            <div className="stat-card__value">{thongKe.luotDung}</div>
            <div className="stat-card__label">Lượt đã sử dụng</div>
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
                  onClick={() => doiTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
              <span className="admin-panel__count">
                {total} khuyến mãi • trang {trang}/{tongSoTrang}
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
                <th>Khuyến mãi</th>
                <th>Mã giảm giá</th>
                <th>Giá trị</th>
                <th>Lượt dùng</th>
                <th>Thời gian</th>
                <th>Trạng thái</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dangTai && (
                <tr><td colSpan={7} className="text-center py-4 text-muted">Đang tải...</td></tr>
              )}
              {!dangTai && danhSach.length === 0 && (
                <tr><td colSpan={7} className="text-center py-4 text-muted">Không có khuyến mãi nào</td></tr>
              )}
              {!dangTai && danhSach.map(km => {
                const tt = BADGE_TRANG_THAI[trangThaiHienThi(km)]
                return (
                  <tr key={km._id}>
                    {/* Tên + icon */}
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div style={{
                          width: 38, height: 38, borderRadius: '50%',
                          background: 'var(--color-primary)', color: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 17, flexShrink: 0,
                        }}>
                          <BiGift />
                        </div>
                        <div>
                          <div className="admin-table__name">{km.ten_KM}</div>
                          {km.mo_ta && <div className="admin-table__desc">{km.mo_ta}</div>}
                        </div>
                      </div>
                    </td>

                    {/* Mã giảm giá */}
                    <td>
                      <div className="d-flex align-items-center gap-1">
                        <code>{km.ma_giam_gia}</code>
                        <button
                          className="admin-icon-btn admin-icon-btn--plain"
                          style={{ width: 26, height: 26, fontSize: 13 }}
                          title="Sao chép mã"
                          onClick={() => saoChepMa(km.ma_giam_gia)}
                        >
                          <BiCopy />
                        </button>
                      </div>
                    </td>

                    {/* Giá trị */}
                    <td style={{ fontSize: 13 }}>
                      <div style={{ fontWeight: 600 }}>{giaTriHienThi(km)}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        Đơn tối thiểu {formatTien(km.don_hang_toi_thieu)}
                      </div>
                    </td>

                    {/* Lượt dùng */}
                    <td style={{ fontSize: 13 }}>{km.da_su_dung || 0} / {km.gioi_han_luot_dung}</td>

                    {/* Thời gian */}
                    <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                      <div className="d-flex align-items-center gap-1">
                        <BiCalendar size={13} className="text-muted" />
                        {formatNgay(km.ngay_bat_dau)} — {formatNgay(km.ngay_ket_thuc)}
                      </div>
                    </td>

                    {/* Trạng thái */}
                    <td>
                      <Badge bg={tt.bg} className="admin-badge">{tt.label}</Badge>
                    </td>

                    {/* Thao tác */}
                    <td className="text-end">
                      <Dropdown align="end">
                        <Dropdown.Toggle as="button" className="admin-icon-btn admin-icon-btn--plain">
                          <BiDotsVerticalRounded />
                        </Dropdown.Toggle>
                        <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} renderOnMount>
                          <Dropdown.Item onClick={() => { setKmXemCT(km); setShowChiTiet(true) }}>
                            <BiGift className="me-2" /> Xem chi tiết
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => { setKmDangSua(km); setShowForm(true) }}>
                            <BiEdit className="me-2" /> Chỉnh sửa
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item
                            className="text-danger"
                            onClick={() => { setKmChoXoa(km); setShowXoa(true) }}
                          >
                            <BiTrash className="me-2" /> Tạm ngừng
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </Table>

          <PhanTrang trang={trang} tongSoTrang={tongSoTrang} onChuyenTrang={setTrang} />
        </div>
      </div>

      {/* Modals */}
      <KhuyenMaiFormModal
        show={showForm}
        onHide={() => setShowForm(false)}
        khuyenMai={kmDangSua}
        onSaved={taiDuLieu}
      />

      <ChiTietModal
        show={showChiTiet}
        onHide={() => { setShowChiTiet(false); setKmXemCT(null) }}
        khuyenMai={kmXemCT}
      />

      <ConfirmModal
        show={showXoa}
        onHide={() => setShowXoa(false)}
        onConfirm={xacNhanXoa}
        loading={dangXoa}
        title="Tạm ngừng khuyến mãi"
        message={`Khuyến mãi "${kmChoXoa?.ten_KM || ''}" sẽ ngừng áp dụng cho khách hàng. Bạn có chắc chắn?`}
        confirmLabel="Tạm ngừng"
      />
    </div>
  )
}

export default KhuyenMaiManager