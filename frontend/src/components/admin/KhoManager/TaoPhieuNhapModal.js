import { useState, useEffect, useRef } from 'react'
import { Modal, Form, Table } from 'react-bootstrap'
import { BiPlus, BiTrash, BiSearch, BiInfoCircle, BiRefresh } from 'react-icons/bi'
import toast from 'react-hot-toast'
import API from '../../../services/api'

const fmt    = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ'
const fmtPct = (n) => (Number(n || 0) * 100).toFixed(0)


const DongChiTiet = ({ idx, dong, danhSachSP, dangTaiSP, onChange, onXoa }) => {
  const [search,  setSearch]  = useState('')
  const [ketQua,  setKetQua]  = useState([])
  const [showDD,  setShowDD]  = useState(false)
  const inputRef = useRef()


  useEffect(() => {
    if (!search.trim() || danhSachSP.length === 0) return
    const results = loc(search, danhSachSP)
    setKetQua(results)
    if (results.length > 0) setShowDD(true)
  }, [danhSachSP])

  const loc = (q, list) => {
    const ql = q.toLowerCase()
    return list.filter(sp =>
      (sp.ten_SP.toLowerCase().includes(ql) || sp.ma_DM?.ten_DM?.toLowerCase().includes(ql))
      && sp.trang_thai
    ).slice(0, 8)
  }

  const timSP = (q) => {
    setSearch(q)
    if (!q.trim()) { setKetQua([]); setShowDD(false); return }
    const results = loc(q, danhSachSP)
    setKetQua(results)

    setShowDD(true)
  }

  const chonSP = (sp) => {
    onChange(idx, {
      ...dong,
      ma_SP: sp._id, ten_SP: sp.ten_SP,
      don_vi: sp.don_vi,
      gia_von_hien_tai: sp.gia_von || 0,  
      gia_ban_hien_tai: sp.gia || 0,
    })
    setSearch(sp.ten_SP)
    setShowDD(false)
  }

  const xoaChon = () => {
    onChange(idx, { ma_SP: '', ten_SP: '', don_vi: '', so_luong_nhap: '', gia_nhap: '',
                    gia_von_hien_tai: 0, gia_ban_hien_tai: 0 })
    setSearch('')
    setKetQua([])
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleSoLuong = (v) => onChange(idx, { ...dong, so_luong_nhap: Number(v) || 0 })
  const handleGia     = (v) => onChange(idx, { ...dong, gia_nhap: Number(v) || 0 })

  const giaCoiCo = dong.gia_von_hien_tai > 0 && dong.gia_nhap > 0
  const giaTang  = giaCoiCo && dong.gia_nhap > dong.gia_von_hien_tai
  const giaGiam  = giaCoiCo && dong.gia_nhap < dong.gia_von_hien_tai

  return (
    <tr>
      <td className="text-muted small align-middle">{idx + 1}</td>

      {/* Ô tìm sản phẩm */}
      <td style={{ position: 'relative', minWidth: 240 }}>
        {dong.ten_SP ? (
     
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: '#e3f2e5', borderRadius: 6, padding: '5px 10px',
          }}>
            <span style={{ fontWeight: 600, fontSize: 13, flex: 1 }}>{dong.ten_SP}</span>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{dong.don_vi}</span>
            <button type="button"
              onClick={xoaChon}
              style={{ border: 'none', background: 'none', color: '#888', padding: 0, lineHeight: 1, fontSize: 16 }}
              title="Đổi sản phẩm"
            >×</button>
          </div>
        ) : (
         
          <>
            <div className="input-group input-group-sm">
              <span className="input-group-text"><BiSearch size={13} /></span>
              <input
                ref={inputRef}
                className="form-control"
                placeholder={dangTaiSP ? 'Đang tải danh sách...' : 'Gõ tên sản phẩm...'}
                disabled={dangTaiSP}
                value={search}
                onChange={e => timSP(e.target.value)}
                onFocus={() => {
           
                  if (ketQua.length > 0) setShowDD(true)
                  else if (search.trim() && danhSachSP.length > 0) {
                    const r = loc(search, danhSachSP)
                    setKetQua(r); setShowDD(r.length > 0)
                  }
                }}
                onBlur={() => setTimeout(() => setShowDD(false), 180)}
              />
            </div>

            {/* Dropdown gợi ý */}
            {showDD && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 999,
                background: '#fff', border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)', boxShadow: '0 4px 16px rgba(0,0,0,.13)',
                maxHeight: 240, overflowY: 'auto',
              }}>
                {ketQua.length === 0 ? (
                  <div style={{ padding: '10px 12px', fontSize: 13, color: 'var(--color-text-muted)' }}>
                    {dangTaiSP ? 'Đang tải...' : 'Không tìm thấy sản phẩm'}
                  </div>
                ) : ketQua.map(sp => (
                  <div key={sp._id}
                    onMouseDown={() => chonSP(sp)}
                    style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f5f5f5' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f4f6f5'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{sp.ten_SP}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                       Tồn: {sp.so_luong_ton} {sp.don_vi}
                      &nbsp;·&nbsp; Giá vốn TB: {fmt(sp.gia_von || 0)}
                      &nbsp;·&nbsp; Giá bán: {fmt(sp.gia)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </td>

      {/* Số lượng */}
      <td style={{ width: 145 }}>
        <div className="input-group input-group-sm">
          <input type="number" min={1} className="form-control"
            placeholder="Số lượng"
            value={dong.so_luong_nhap || ''}
            onChange={e => handleSoLuong(e.target.value)}
            style={{ minWidth: 60 }}
          />
          {dong.don_vi && (
            <span className="input-group-text" style={{ fontSize: 11, paddingInline: 6, flexShrink: 0 }}>{dong.don_vi}</span>
          )}
        </div>
      </td>

      {/* Giá nhập */}
      <td style={{ width: 150 }}>
        <input type="number" min={0} className="form-control form-control-sm"
          placeholder="Giá nhập (đ)"
          value={dong.gia_nhap || ''}
          onChange={e => handleGia(e.target.value)}
          style={{ borderColor: giaTang ? '#ff6f00' : giaGiam ? '#2e7d32' : '' }}
        />
        {/* Cảnh báo giá thay đổi so với lần nhập trước */}
        {giaCoiCo && dong.gia_nhap !== dong.gia_von_hien_tai && (
          <div style={{ fontSize: 10, marginTop: 2, color: giaTang ? '#c95000' : '#1b5e20' }}>
            {giaTang ? '▲' : '▼'} Giá vốn TB hiện tại: {fmt(dong.gia_von_hien_tai)}
          </div>
        )}
      </td>

      {/* Thành tiền */}
      <td style={{ width: 130 }}>
        <span className="small fw-semibold" style={{ color: 'var(--color-primary)' }}>
          {dong.ma_SP && dong.so_luong_nhap && dong.gia_nhap
            ? fmt(dong.so_luong_nhap * dong.gia_nhap)
            : '—'}
        </span>
      </td>

      {/* Xóa dòng */}
      <td style={{ width: 46 }}>
        <button type="button" className="admin-icon-btn admin-icon-btn--plain"
          onClick={() => onXoa(idx)} title="Xóa dòng"
          style={{ color: 'var(--color-danger)' }}
        >
          <BiTrash size={16} />
        </button>
      </td>
    </tr>
  )
}


const CapNhatGiaBanPanel = ({ danhSachDoiGia, onDone }) => {
  const markup = 30  
  const [rows, setRows] = useState(() =>
    danhSachDoiGia.map(d => ({
      ma_SP:         d.ma_SP,
      ten_SP:        d.ten_SP,
      gia_cu:        d.gia_ban_hien_tai,
      gia_von_truoc: d.gia_von_truoc,
      gia_von:       d.gia_von_moi,   
      markup,
      gia_moi:       Math.ceil(d.gia_von_moi * (1 + markup / 100) / 1000) * 1000,
      chon:          true,
    }))
  )
  const [dangLuu, setDangLuu] = useState(false)

  const doiMarkup = (idx, pct) => {
    setRows(prev => prev.map((r, i) => i !== idx ? r : {
      ...r,
      markup: pct,
      gia_moi: Math.ceil(r.gia_von * (1 + pct / 100) / 1000) * 1000,
    }))
  }

  const doiGiaMoi = (idx, val) => {
    setRows(prev => prev.map((r, i) => i !== idx ? r : { ...r, gia_moi: Number(val) || 0 }))
  }

  const apDung = async () => {
    const chosen = rows.filter(r => r.chon)
    if (chosen.length === 0) { onDone(); return }
    setDangLuu(true)
    try {
      await Promise.all(chosen.map(r =>
        API.put(`/san-pham/${r.ma_SP}`, {
          gia_ban: r.gia_moi,
          gia_goc: r.gia_moi,
          phan_tram_giam: 0,
        })
      ))
      toast.success(`Đã cập nhật giá bán cho ${chosen.length} sản phẩm`)
    } catch {
      toast.error('Cập nhật giá thất bại, vui lòng chỉnh tay trong trang Sản phẩm')
    } finally {
      setDangLuu(false)
      onDone()
    }
  }

  return (
    <div>
      {/* Banner giải thích */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: 12,
        background: '#fff8e1', border: '1px solid #ffe082',
        borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: 16,
      }}>
        <BiInfoCircle size={20} style={{ color: '#f57f17', flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>
            Giá vốn bình quân thay đổi — đề xuất cập nhật giá bán
          </div>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: 0 }}>
            Giá vốn bình quân (đã gộp tồn cũ + lần nhập này) của các sản phẩm dưới đây
            <strong> khác với trước khi nhập</strong>.
            Hệ thống tự tính <em>Giá bán đề xuất = Giá vốn bình quân × (1 + % lãi)</em>.
            Bạn có thể chỉnh tay hoặc bỏ qua từng sản phẩm.
          </p>
        </div>
      </div>

      <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: 16 }}>
        <Table className="admin-table mb-0" size="sm" responsive>
          <thead>
            <tr>
              <th style={{ width: 36 }}>
                <input type="checkbox" checked={rows.every(r => r.chon)}
                  onChange={e => setRows(prev => prev.map(r => ({ ...r, chon: e.target.checked })))}
                />
              </th>
              <th>Sản phẩm</th>
              <th style={{ width: 120 }}>Giá vốn TB cũ</th>
              <th style={{ width: 120 }}>Giá vốn TB mới</th>
              <th style={{ width: 90 }}>% Lãi</th>
              <th style={{ width: 140 }}>Giá bán đề xuất</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.ma_SP} style={{ opacity: r.chon ? 1 : 0.45 }}>
                <td>
                  <input type="checkbox" checked={r.chon}
                    onChange={e => setRows(prev => prev.map((x, j) => j !== i ? x : { ...x, chon: e.target.checked }))}
                  />
                </td>
                <td>
                  <div className="admin-table__name">{r.ten_SP}</div>
                  <div className="admin-table__desc">Giá bán hiện tại: {fmt(r.gia_cu)}</div>
                </td>
                <td>
                  <span className="small text-muted">{fmt(r.gia_von_truoc)}</span>
                </td>
                <td>
                  <span className="small fw-semibold" style={{
                    color: r.gia_von > r.gia_von_truoc ? '#c95000' : r.gia_von < r.gia_von_truoc ? '#1b5e20' : 'inherit'
                  }}>
                    {r.gia_von > r.gia_von_truoc ? '▲ ' : r.gia_von < r.gia_von_truoc ? '▼ ' : ''}{fmt(r.gia_von)}
                  </span>
                </td>
                <td>
                  <div className="input-group input-group-sm">
                    <input type="number" min={0} max={500} className="form-control"
                      value={r.markup}
                      onChange={e => doiMarkup(i, Number(e.target.value) || 0)}
                      disabled={!r.chon}
                    />
                    <span className="input-group-text" style={{ fontSize: 11 }}>%</span>
                  </div>
                </td>
                <td>
                  <input type="number" min={0} className="form-control form-control-sm"
                    value={r.gia_moi}
                    onChange={e => doiGiaMoi(i, e.target.value)}
                    disabled={!r.chon}
                    style={{ fontWeight: 600, color: 'var(--color-primary)' }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button className="btn btn-light" onClick={onDone} disabled={dangLuu}>
          Bỏ qua, không cập nhật
        </button>
        <button className="btn-fruit-primary" onClick={apDung} disabled={dangLuu}>
          {dangLuu
            ? 'Đang cập nhật...'
            : `Áp dụng giá cho ${rows.filter(r => r.chon).length} sản phẩm`}
        </button>
      </div>
    </div>
  )
}

const DONG_RONG = {
  ma_SP: '', ten_SP: '', don_vi: '',
  so_luong_nhap: '', gia_nhap: '',
  gia_von_hien_tai: 0, gia_ban_hien_tai: 0,
}

const TaoPhieuNhapModal = ({ show, onHide, onSaved }) => {
  const [buoc, setBuoc]       = useState(1)   
  const [form, setForm]       = useState({ ma_NCC: '', ngay_nhap: '', ghi_chu: '' })
  const [chiTiet, setChiTiet] = useState([{ ...DONG_RONG }])
  const [danhSachNCC, setDanhSachNCC] = useState([])
  const [danhSachSP,  setDanhSachSP]  = useState([])
  const [dangTaiSP,   setDangTaiSP]   = useState(false)
  const [dangLuu,     setDangLuu]     = useState(false)
  const [doiGia,      setDoiGia]      = useState([])  

  useEffect(() => {
    if (!show) return
    setBuoc(1)
    setForm({ ma_NCC: '', ngay_nhap: new Date().toISOString().slice(0, 10), ghi_chu: '' })
    setChiTiet([{ ...DONG_RONG }])

    API.get('/nha-cung-cap').then(r => setDanhSachNCC(r.data.data || [])).catch(() => {})

    setDangTaiSP(true)
    API.get('/san-pham', { params: { limit: 500, trang_thai: true } })
      .then(r => setDanhSachSP(r.data.data || []))
      .catch(() => {})
      .finally(() => setDangTaiSP(false))
  }, [show])

  const capNhatDong = (idx, val) => setChiTiet(prev => prev.map((d, i) => i === idx ? val : d))
  const xoaDong     = (idx) => setChiTiet(prev => prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev)
  const themDong    = ()    => setChiTiet(prev => [...prev, { ...DONG_RONG }])

  const tongTienNhap = chiTiet.reduce((acc, d) =>
    acc + (Number(d.so_luong_nhap) * Number(d.gia_nhap) || 0), 0
  )

  const validate = () => {
    if (!form.ma_NCC)    { toast.error('Vui lòng chọn nhà cung cấp'); return false }
    if (!form.ngay_nhap) { toast.error('Vui lòng nhập ngày nhập'); return false }
    if (chiTiet.length === 0) { toast.error('Cần ít nhất 1 mặt hàng'); return false }
    for (const d of chiTiet) {
      if (!d.ma_SP)                     { toast.error('Vui lòng chọn sản phẩm cho tất cả dòng'); return false }
      if (!d.so_luong_nhap || d.so_luong_nhap < 1) { toast.error('Số lượng phải ≥ 1'); return false }
      if (d.gia_nhap === '' || d.gia_nhap < 0)      { toast.error('Giá nhập không hợp lệ'); return false }
    }
    return true
  }

  const luuPhieu = async () => {
    if (!validate()) return
    setDangLuu(true)
    try {
      const res = await API.post('/phieu-nhap', {
        ma_NCC:    form.ma_NCC,
        ngay_nhap: form.ngay_nhap,
        ghi_chu:   form.ghi_chu,
        chi_tiet:  chiTiet.map(d => ({
          ma_SP:         d.ma_SP,
          so_luong_nhap: Number(d.so_luong_nhap),
          gia_nhap:      Number(d.gia_nhap),
        })),
      })
      toast.success('Tạo phiếu nhập thành công! Tồn kho đã được cập nhật.')
      onSaved?.()

      const giaVonCapNhat = res.data?.gia_von_cap_nhat || []
      const spDoiGia = chiTiet
        .map((d) => {
          const gv = giaVonCapNhat.find((g) => g.ma_SP === d.ma_SP)
          return gv ? { ...d, gia_von_truoc: gv.gia_von_truoc, gia_von_moi: gv.gia_von_moi } : null
        })
        .filter((d) => d && d.gia_von_moi !== d.gia_von_truoc)

      if (spDoiGia.length > 0) {
        setDoiGia(spDoiGia)
        setBuoc(2)   
      } else {
        onHide()
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Tạo phiếu nhập thất bại')
    } finally {
      setDangLuu(false)
    }
  }

  return (
    <Modal show={show} onHide={onHide} centered size="xl" backdrop={dangLuu ? 'static' : true}>
      <Modal.Header closeButton={!dangLuu}>
        <Modal.Title style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
          {buoc === 1 ? 'Tạo phiếu nhập kho mới' : ' Đề xuất cập nhật giá bán'}
          {buoc === 2 && (
            <span style={{
              fontSize: 11, fontWeight: 500, background: '#fff8e1',
              color: '#c95000', border: '1px solid #ffe082',
              borderRadius: 20, padding: '2px 10px',
            }}>
              Bước 2 / 2 (tùy chọn)
            </span>
          )}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {buoc === 1 && (
          <>
            {/* Thông tin phiếu */}
            <div className="row g-3 mb-4">
              <div className="col-md-5">
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Nhà cung cấp <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select size="sm" value={form.ma_NCC}
                    onChange={e => setForm(f => ({ ...f, ma_NCC: e.target.value }))}>
                    <option value="">— Chọn nhà cung cấp —</option>
                    {danhSachNCC.map(ncc => (
                      <option key={ncc._id} value={ncc._id}>{ncc.ten_NCC}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-3">
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Ngày nhập <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control size="sm" type="date" value={form.ngay_nhap}
                    onChange={e => setForm(f => ({ ...f, ngay_nhap: e.target.value }))} />
                </Form.Group>
              </div>
              <div className="col-md-4">
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>Ghi chú</Form.Label>
                  <Form.Control size="sm" type="text"
                    placeholder="Lô hàng tháng 6, chất lượng A..."
                    value={form.ghi_chu}
                    onChange={e => setForm(f => ({ ...f, ghi_chu: e.target.value }))} />
                </Form.Group>
              </div>
            </div>

            {/* Tiêu đề bảng + nút thêm dòng */}
            <div className="d-flex align-items-center justify-content-between mb-2">
              <h6 className="fw-bold mb-0" style={{ color: 'var(--color-text)' }}>
                Chi tiết mặt hàng nhập
                {dangTaiSP && (
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 400, marginLeft: 8 }}>
                    <BiRefresh size={12} style={{ animation: 'spin 1s linear infinite' }} /> Đang tải danh sách SP...
                  </span>
                )}
              </h6>
              <button type="button"
                className="btn-fruit-primary"
                style={{ fontSize: 12, padding: '6px 14px' }}
                onClick={themDong}
              >
                <BiPlus /> Thêm dòng
              </button>
            </div>

            <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
              <Table className="admin-table mb-0" size="sm">
                <thead>
                  <tr>
                    <th style={{ width: 36 }}>#</th>
                    <th>Sản phẩm</th>
                    <th style={{ width: 145 }}>Số lượng</th>
                    <th style={{ width: 150 }}>Giá nhập (đ)</th>
                    <th style={{ width: 130 }}>Thành tiền</th>
                    <th style={{ width: 46 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {chiTiet.map((dong, idx) => (
                    <DongChiTiet
                      key={idx} idx={idx} dong={dong}
                      danhSachSP={danhSachSP}
                      dangTaiSP={dangTaiSP}
                      onChange={capNhatDong}
                      onXoa={xoaDong}
                    />
                  ))}
                </tbody>
              </Table>
            </div>

            {/* Tổng tiền + note giá bán */}
            <div className="d-flex align-items-start justify-content-between mt-3 gap-3">
              {/* Giải thích giá bán */}
              <div style={{
                flex: 1, fontSize: 12, color: 'var(--color-text-muted)',
                background: '#f4f6f5', borderRadius: 8, padding: '10px 14px',
                border: '1px solid var(--color-border)',
              }}>
                <BiInfoCircle size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
                <strong>Giá bán sản phẩm</strong> sẽ <em>không tự động thay đổi</em> khi tạo phiếu nhập.
                Nếu giá nhập thay đổi so với lần trước, hệ thống sẽ hỏi bạn
                có muốn <strong>cập nhật giá bán</strong> ở bước tiếp theo.
              </div>

              {tongTienNhap > 0 && (
                <div className="text-end p-3 rounded-3 flex-shrink-0"
                  style={{ background: '#e3f2e5', minWidth: 220 }}>
                  <div className="text-muted small">Tổng tiền nhập kho</div>
                  <div className="fw-bold" style={{ fontSize: 20, color: 'var(--color-primary)' }}>
                    {fmt(tongTienNhap)}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {buoc === 2 && (
          <CapNhatGiaBanPanel
            danhSachDoiGia={doiGia}
            onDone={onHide}
          />
        )}
      </Modal.Body>

      {buoc === 1 && (
        <Modal.Footer>
          <button className="btn btn-light" onClick={onHide} disabled={dangLuu}>Hủy</button>
          <button className="btn-fruit-primary" onClick={luuPhieu} disabled={dangLuu || dangTaiSP}>
            {dangLuu ? 'Đang lưu...' : 'Tạo phiếu nhập'}
          </button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default TaoPhieuNhapModal