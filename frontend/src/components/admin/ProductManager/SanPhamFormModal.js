import { useEffect, useState, useRef } from 'react'
import { Modal, Form, Row, Col, Button, Nav, Image } from 'react-bootstrap'
import toast from 'react-hot-toast'
import { BiImage, BiX, BiLeaf, BiSolidStar } from 'react-icons/bi'

import { productService } from '../../../services/productService'
import { DON_VI_LIST, FORM_INIT } from './constants'
import { giaField } from './helpers'

const SanPhamFormModal = ({ show, onHide, sanPham, danhMucList, onSaved }) => {
  const [form,        setForm]        = useState(FORM_INIT)
  const [nguonAnh,    setNguonAnh]    = useState('file')
  const [anhCuGiuLai, setAnhCuGiuLai] = useState([])
  const [anhMoi,      setAnhMoi]      = useState([])
  const [linkAnhInput, setLinkAnhInput] = useState('') 
  const [linkAnhList,  setLinkAnhList]  = useState([]) 
  const [linkLoi,     setLinkLoi]     = useState(false)
  const [loiIchInput, setLoiIchInput] = useState('')
  const [loi,         setLoi]         = useState('')
  const [dangLuu,     setDangLuu]     = useState(false)
  const fileRef = useRef()
  const dangSua = Boolean(sanPham?._id)

  useEffect(() => {
    if (!show) return
    setLoi(''); setAnhMoi([]); setLoiIchInput('')
    setNguonAnh('file'); setLinkAnhInput(''); setLinkLoi(false)

    if (dangSua) {
      const giaBan = giaField(sanPham)
      const giaGoc = sanPham.gia_goc || 0
      const pct    = sanPham.phan_tram_giam || (giaGoc > 0 ? Math.round((1 - giaBan / giaGoc) * 100) : '')
      setForm({
        ten_SP:         sanPham.ten_SP       || '',
        ma_DM:          sanPham.ma_DM?._id || sanPham.ma_DM || '',
        gia_goc:        giaGoc || '',
        phan_tram_giam: pct,
        gia_ban:        giaBan,
        so_luong_ton:   sanPham.so_luong_ton ?? 0,
        don_vi:         sanPham.don_vi       || 'kg',
        quy_cach:       sanPham.quy_cach     || '',
        mo_ta:          sanPham.mo_ta        || '',
        trang_thai:     sanPham.trang_thai   ?? true,
        noi_bat:        sanPham.noi_bat      ?? false,
        loi_ich:        sanPham.dinh_duong?.loi_ich || [],
      })
      const anhCu = (sanPham.hinh_anh || []).map(a => typeof a === 'string' ? a : a?.url).filter(Boolean)
      setAnhCuGiuLai(anhCu)
      setLinkAnhList([])
    } else {
      setForm(FORM_INIT)
      setAnhCuGiuLai([])
      setLinkAnhList([])
    }
  }, [show, sanPham, dangSua])

  const tinhGiaBan = (giaGoc, pct) => {
    const g = parseFloat(giaGoc)
    const p = parseFloat(pct)
    if (!isNaN(g) && g > 0 && !isNaN(p) && p >= 0 && p <= 100) {
      return Math.round(g * (1 - p / 100))
    }
    return ''
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    const val = type === 'checkbox' ? checked : value
    setForm(prev => {
      const next = { ...prev, [name]: val }
      if (name === 'gia_goc')        next.gia_ban = tinhGiaBan(value, prev.phan_tram_giam)
      if (name === 'phan_tram_giam') next.gia_ban = tinhGiaBan(prev.gia_goc, value)
      return next
    })
  }

  // ── Ảnh từ file ──
  const handleFiles = (e) => {
    const selected = Array.from(e.target.files || [])
    setAnhMoi(prev => [...prev, ...selected.map(f => ({ file: f, preview: URL.createObjectURL(f) }))])
    e.target.value = ''
  }

  const xoaAnhCu = (idx) => setAnhCuGiuLai(prev => prev.filter((_, i) => i !== idx))
  const xoaAnhMoi = (idx) => setAnhMoi(prev => prev.filter((_, i) => i !== idx))

  // ── Ảnh từ link ──
  const themLinkAnh = () => {
    const url = linkAnhInput.trim()
    if (!/^https?:\/\/.+/i.test(url)) { setLinkLoi(true); return }
    setLinkAnhList(prev => [...prev, url])
    setLinkAnhInput('')
    setLinkLoi(false)
  }

  const xoaLinkAnh = (idx) => setLinkAnhList(prev => prev.filter((_, i) => i !== idx))

  // ── Lợi ích ──
  const themLoiIch = () => {
    const val = loiIchInput.trim()
    if (!val) return
    setForm(prev => ({ ...prev, loi_ich: [...prev.loi_ich, val] }))
    setLoiIchInput('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.ten_SP.trim()) { setLoi('Vui lòng nhập tên sản phẩm'); return }
    if (!form.gia_ban)       { setLoi('Vui lòng nhập giá bán');       return }

    setDangLuu(true); setLoi('')
    try {
      const fd = new FormData()
      fd.append('ten_SP',         form.ten_SP.trim())
      fd.append('ma_DM',          form.ma_DM)
      fd.append('gia',            form.gia_ban)        
      fd.append('gia_goc',        form.gia_goc || 0)
      fd.append('phan_tram_giam', form.phan_tram_giam || 0)
      fd.append('so_luong_ton',   form.so_luong_ton)
      fd.append('don_vi',         form.don_vi)
      fd.append('quy_cach',       form.quy_cach || '')
      fd.append('mo_ta',          form.mo_ta)
      fd.append('trang_thai',     form.trang_thai)
      fd.append('noi_bat',        form.noi_bat)
      fd.append('loi_ich', JSON.stringify(form.loi_ich))


      anhMoi.forEach(({ file }) => fd.append('hinh_anh', file))


      const danhSachLinkAnh = [...anhCuGiuLai, ...linkAnhList]
      if (dangSua || danhSachLinkAnh.length > 0) {
        fd.append('hinh_anh_url', danhSachLinkAnh.join('|||'))
      }

      if (dangSua) {
        await productService.capNhat(sanPham._id, fd)
        toast.success('Cập nhật sản phẩm thành công')
      } else {
        await productService.them(fd)
        toast.success('Thêm sản phẩm thành công')
      }
      onSaved?.(); onHide()
    } catch (err) {
      const msg = err?.response?.data?.message || 'Có lỗi xảy ra'
      setLoi(msg); toast.error(msg)
    } finally {
      setDangLuu(false)
    }
  }

  const giaBanHienThi = form.gia_ban ? Number(form.gia_ban).toLocaleString('vi-VN') + ' ₫' : ''

  return (
    <Modal show={show} onHide={onHide} centered size="lg" scrollable>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton style={{ position: 'sticky', top: 0, zIndex: 10, background: '#fff' }}>
          <div>
            <Modal.Title>{dangSua ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</Modal.Title>
            <small className="text-muted">Nhập thông tin sản phẩm và lợi ích sức khỏe</small>
          </div>
        </Modal.Header>

        <Modal.Body style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 200px)' }}>
          {loi && <div className="alert alert-danger py-2 mb-3">{loi}</div>}

          {/* ── Thông tin cơ bản ── */}
          <p style={{ color: 'var(--color-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <BiLeaf /> THÔNG TIN CƠ BẢN
          </p>

          <Form.Group className="mb-3">
            <Form.Label>Tên sản phẩm <span className="text-danger">*</span></Form.Label>
            <Form.Control name="ten_SP" value={form.ten_SP} onChange={handleChange}
              placeholder="Nhập tên sản phẩm..." autoFocus />
          </Form.Group>

          <Row className="mb-3">
            <Col sm={12}>
              <Form.Label>Danh mục</Form.Label>
              <Form.Select name="ma_DM" value={form.ma_DM} onChange={handleChange}>
                <option value="">Chọn danh mục</option>
                {danhMucList.map(dm => (
                  <option key={dm._id} value={dm._id}>{dm.ten_DM}</option>
                ))}
              </Form.Select>
            </Col>
          </Row>

          {/* ── Thiết lập giá ── */}
          <div style={{ background: '#f8fdf8', border: '1px solid #e8f5e9', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
            <p className="mb-2" style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-primary)' }}>
              Thiết lập giá
            </p>
            <Row className="g-2">
              <Col sm={4}>
                <Form.Label style={{ fontSize: 13 }}>Giá gốc (VNĐ)</Form.Label>
                <Form.Control type="number" name="gia_goc" value={form.gia_goc}
                  onChange={handleChange} placeholder="0" min="0" />
              </Col>
              <Col sm={3}>
                <Form.Label style={{ fontSize: 13 }}>% Giảm giá</Form.Label>
                <div className="input-group">
                  <Form.Control type="number" name="phan_tram_giam" value={form.phan_tram_giam}
                    onChange={handleChange} placeholder="0" min="0" max="100" />
                  <span className="input-group-text">%</span>
                </div>
              </Col>
              <Col sm={5}>
                <Form.Label style={{ fontSize: 13 }}>
                  Giá bán (VNĐ) <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control type="number" name="gia_ban" value={form.gia_ban}
                  onChange={handleChange} placeholder="0" min="0"
                  style={{ fontWeight: 700, color: 'var(--color-primary)' }} />
                {giaBanHienThi && (
                  <small style={{ color: 'var(--color-primary)', fontWeight: 600 }}>→ {giaBanHienThi}</small>
                )}
              </Col>
            </Row>
            {form.gia_goc && form.gia_ban && Number(form.gia_goc) > Number(form.gia_ban) && (
              <small className="text-muted mt-1 d-block">
                Tiết kiệm {(Number(form.gia_goc) - Number(form.gia_ban)).toLocaleString('vi-VN')} ₫
                ({Math.round((1 - Number(form.gia_ban) / Number(form.gia_goc)) * 100)}%)
              </small>
            )}
          </div>

          <Row className="mb-3">
            <Col sm={4}>
              <Form.Label>Số lượng kho</Form.Label>
              <Form.Control type="number" name="so_luong_ton" value={form.so_luong_ton}
                onChange={handleChange} min="0" />
            </Col>
            <Col sm={4}>
              <Form.Label>Đơn vị</Form.Label>
              <Form.Select name="don_vi" value={form.don_vi} onChange={handleChange}>
                {DON_VI_LIST.map(u => <option key={u} value={u}>{u}</option>)}
              </Form.Select>
            </Col>
            <Col sm={4}>
              <Form.Label>
                Quy cách đóng gói
                <small className="text-muted ms-1" style={{ fontWeight: 400 }}>(không bắt buộc)</small>
              </Form.Label>
              <Form.Control
                type="text" name="quy_cach" value={form.quy_cach}
                onChange={handleChange} placeholder="VD: 500g, 1 lít, 6 trái..."
              />
            </Col>
          </Row>

          {/* ── Hình ảnh ── */}
          <p style={{ color: 'var(--color-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <BiImage /> HÌNH ẢNH SẢN PHẨM
          </p>

          {/* Tab chọn nguồn ảnh: file hoặc link */}
          <Nav variant="pills" className="admin-form__img-tabs mb-3">
            <Nav.Item>
              <Nav.Link active={nguonAnh === 'file'} onClick={() => setNguonAnh('file')}>
                Tải ảnh từ máy
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link active={nguonAnh === 'link'} onClick={() => setNguonAnh('link')}>
                Dán link ảnh
              </Nav.Link>
            </Nav.Item>
          </Nav>

          {nguonAnh === 'file' ? (
            // ── Tab ảnh từ file ──
            <div className="d-flex gap-2 flex-wrap mb-3">
              <div onClick={() => fileRef.current?.click()} style={{
                width: 110, height: 110, border: '2px dashed #ccc', borderRadius: 10,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#aaa', fontSize: 12, background: '#fafafa', flexShrink: 0,
              }}>
                <BiImage size={26} />
                <span className="mt-1">Chọn ảnh</span>
              </div>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />

              {/* Ảnh cũ đã có sẵn (khi sửa sản phẩm) */}
              {anhCuGiuLai.map((src, i) => (
                <div key={`cu-${i}`} style={{ position: 'relative', width: 110, height: 110, flexShrink: 0 }}>
                  <img src={src} alt="" style={{
                    width: '100%', height: '100%', objectFit: 'cover',
                    borderRadius: 10, border: '1px solid #eee',
                  }} />
                  <button type="button" onClick={() => xoaAnhCu(i)} style={{
                    position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,.55)',
                    border: 'none', borderRadius: '50%', width: 22, height: 22,
                    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', padding: 0,
                  }}>
                    <BiX size={14} />
                  </button>
                </div>
              ))}

              {/* Ảnh mới vừa chọn từ máy trong lần sửa/thêm này */}
              {anhMoi.map(({ preview }, i) => (
                <div key={`moi-${i}`} style={{ position: 'relative', width: 110, height: 110, flexShrink: 0 }}>
                  <img src={preview} alt="" style={{
                    width: '100%', height: '100%', objectFit: 'cover',
                    borderRadius: 10, border: '1px solid #eee',
                  }} />
                  <button type="button" onClick={() => xoaAnhMoi(i)} style={{
                    position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,.55)',
                    border: 'none', borderRadius: '50%', width: 22, height: 22,
                    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', padding: 0,
                  }}>
                    <BiX size={14} />
                  </button>
                </div>
              ))}

              {(anhCuGiuLai.length + anhMoi.length) > 0 && (anhCuGiuLai.length + anhMoi.length) < 5 && (
                <div onClick={() => fileRef.current?.click()} style={{
                  width: 110, height: 110, border: '2px dashed #d6ead6', borderRadius: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--color-primary)', fontSize: 26,
                  background: '#f1f8f1', flexShrink: 0,
                }}>+</div>
              )}
            </div>
          ) : (
            // ── Tab ảnh từ link ──
            <div className="mb-3">
              <div className="input-group mb-2">
                <Form.Control
                  type="url"
                  placeholder="https://example.com/anh.jpg"
                  value={linkAnhInput}
                  onChange={e => { setLinkAnhInput(e.target.value); setLinkLoi(false) }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); themLinkAnh() } }}
                  isInvalid={linkLoi}
                />
                <Button variant="outline-secondary" onClick={themLinkAnh}>Thêm</Button>
                <Form.Control.Feedback type="invalid">
                  Link không hợp lệ, phải bắt đầu bằng http:// hoặc https://
                </Form.Control.Feedback>
              </div>

              {linkAnhList.length > 0 && (
                <div className="d-flex gap-2 flex-wrap">
                  {linkAnhList.map((url, i) => (
                    <div key={i} style={{ position: 'relative', width: 110, height: 110, flexShrink: 0 }}>
                      <Image
                        src={url} alt="" rounded
                        style={{ width: '100%', height: '100%', objectFit: 'cover', border: '1px solid #eee' }}
                        onError={(e) => { e.target.style.display = 'none' }}
                      />
                      <button type="button" onClick={() => xoaLinkAnh(i)} style={{
                        position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,.55)',
                        border: 'none', borderRadius: '50%', width: 22, height: 22,
                        color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', padding: 0,
                      }}>
                        <BiX size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Lợi ích sức khỏe ── */}
          <div style={{ background: '#f0faf0', borderRadius: 10, border: '1px solid #d6ead6', padding: '14px 16px', marginBottom: 16 }}>
            <p style={{ color: 'var(--color-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <BiLeaf /> LỢI ÍCH SỨC KHỎE
              <small style={{ fontWeight: 400, color: '#888', fontSize: 12 }}>
                (sẽ lưu vào bảng dinh dưỡng)
              </small>
            </p>
            <div className="d-flex flex-wrap gap-2">
              {form.loi_ich.map((li, i) => (
                <span key={i} className="badge d-flex align-items-center gap-1"
                  style={{ background: '#d6ead6', color: '#1b5e20', fontWeight: 500, fontSize: 12, padding: '5px 10px' }}>
                  {li}
                  <BiX style={{ cursor: 'pointer' }}
                    onClick={() => setForm(p => ({ ...p, loi_ich: p.loi_ich.filter((_, j) => j !== i) }))} />
                </span>
              ))}
              <div className="input-group input-group-sm" style={{ width: 'auto' }}>
                <Form.Control
                  placeholder="Thêm lợi ích..."
                  value={loiIchInput}
                  onChange={e => setLoiIchInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); themLoiIch() } }}
                  style={{ width: 160 }}
                />
                <button type="button" className="btn btn-sm"
                  style={{ background: 'var(--color-primary)', color: '#fff', border: 'none' }}
                  onClick={themLoiIch}>
                  + Thêm
                </button>
              </div>
            </div>
          </div>

          {/* ── Mô tả + trạng thái ── */}
          <Form.Group className="mb-3">
            <div className="d-flex justify-content-between align-items-center">
              <Form.Label className="mb-1">Mô tả sản phẩm</Form.Label>
              <small className="text-muted">{form.mo_ta.length} ký tự</small>
            </div>
            <Form.Control
              as="textarea" rows={6} name="mo_ta" value={form.mo_ta}
              onChange={handleChange} placeholder="Mô tả chi tiết về sản phẩm: nguồn gốc, hương vị, cách bảo quản, gợi ý sử dụng..."
              style={{ resize: 'vertical', minHeight: 140 }}
            />
          </Form.Group>

          <div className="d-flex flex-wrap gap-4">
            <Form.Check type="switch" id="sw_trang_thai" name="trang_thai"
              label="Đang kinh doanh" checked={form.trang_thai} onChange={handleChange} />
            <Form.Check type="switch" id="sw_noi_bat" name="noi_bat"
              label={<span>Sản phẩm nổi bật <BiSolidStar style={{ color: '#f5a623' }} /></span>}
              checked={form.noi_bat} onChange={handleChange} />
          </div>
          {form.noi_bat && (
            <small className="text-muted d-block mt-1">
              Sản phẩm sẽ được ưu tiên hiển thị ở trang chủ và trong gợi ý của AI tư vấn.
            </small>
          )}
        </Modal.Body>

        <Modal.Footer style={{ position: 'sticky', bottom: 0, background: '#fff' }}>
          <Button variant="light" onClick={onHide} disabled={dangLuu}>Hủy bỏ</Button>
          <Button type="submit" className="btn-fruit-primary" disabled={dangLuu}>
            {dangLuu ? 'Đang lưu...' : dangSua ? 'Lưu thay đổi' : 'Lưu sản phẩm'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

export default SanPhamFormModal