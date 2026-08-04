import { useEffect, useState } from 'react'
import { Modal, Form, Button, Row, Col, Image, Nav } from 'react-bootstrap'
import toast from 'react-hot-toast'
import { danhMucService } from '../../services/danhMucService'

const TRANG_THAI_MAC_DINH = { ten_DM: '', mo_ta: '', thu_tu: 0, trang_thai: true }

const DanhMucFormModal = ({ show, onHide, danhMuc, onSaved }) => {
  const [form, setForm] = useState(TRANG_THAI_MAC_DINH)

  const [nguonAnh, setNguonAnh] = useState('file')
  const [file, setFile] = useState(null)
  const [linkAnh, setLinkAnh] = useState('')
  const [preview, setPreview] = useState('')
  const [linkLoi, setLinkLoi] = useState(false)

  const [dangLuu, setDangLuu] = useState(false)
  const [loi, setLoi] = useState('')

  const dangSua = Boolean(danhMuc?._id)

  useEffect(() => {
    if (show) {
      setForm({
        ten_DM: danhMuc?.ten_DM || '',
        mo_ta: danhMuc?.mo_ta || '',
        thu_tu: danhMuc?.thu_tu ?? 0,
        trang_thai: danhMuc?.trang_thai ?? true,
      })
      setNguonAnh('file')
      setFile(null)
      setLinkAnh('')
      setLinkLoi(false)
      setPreview(danhMuc?.hinh_anh || '')
      setLoi('')
    }
  }, [show, danhMuc])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleLinkAnh = (e) => {
    const value = e.target.value
    setLinkAnh(value)
    setLinkLoi(false)
    setPreview(value.trim())
  }

  const doiNguonAnh = (nguon) => {
    setNguonAnh(nguon)
    if (nguon === 'file') {
      setLinkAnh('')
      setPreview(file ? preview : danhMuc?.hinh_anh || '')
    } else {
      setFile(null)
      setPreview(linkAnh || danhMuc?.hinh_anh || '')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.ten_DM.trim()) {
      setLoi('Vui lòng nhập tên danh mục')
      return
    }
    if (nguonAnh === 'link' && linkAnh.trim() && !/^https?:\/\/.+/i.test(linkAnh.trim())) {
      setLoi('Link ảnh không hợp lệ, phải bắt đầu bằng http:// hoặc https://')
      return
    }

    setDangLuu(true)
    setLoi('')
    try {
      const fd = new FormData()
      fd.append('ten_DM', form.ten_DM.trim())
      fd.append('mo_ta', form.mo_ta)
      fd.append('thu_tu', form.thu_tu)
      fd.append('trang_thai', form.trang_thai)

      if (nguonAnh === 'file' && file) {
        fd.append('hinh_anh', file)
      } else if (nguonAnh === 'link' && linkAnh.trim()) {
        fd.append('hinh_anh_url', linkAnh.trim())
      }

      if (dangSua) {
        await danhMucService.capNhat(danhMuc._id, fd)
        toast.success('Cập nhật danh mục thành công')
      } else {
        await danhMucService.them(fd)
        toast.success('Thêm danh mục thành công')
      }
      onSaved?.()
      onHide()
    } catch (err) {
      const msg = err?.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại'
      setLoi(msg)
      toast.error(msg)
    } finally {
      setDangLuu(false)
    }
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{dangSua ? 'Sửa danh mục' : 'Thêm danh mục mới'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {loi && <div className="alert alert-danger py-2">{loi}</div>}

          <Form.Group className="mb-3">
            <Form.Label>Tên danh mục <span className="text-danger">*</span></Form.Label>
            <Form.Control
              name="ten_DM"
              value={form.ten_DM}
              onChange={handleChange}
              placeholder="VD: Trái cây có múi"
              autoFocus
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Mô tả</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="mo_ta"
              value={form.mo_ta}
              onChange={handleChange}
              placeholder="Mô tả ngắn về danh mục..."
            />
          </Form.Group>

          {/* ── Chọn nguồn ảnh: tải lên hoặc dán link ── */}
          <Form.Group className="mb-3">
            <Form.Label>Hình ảnh</Form.Label>
            <Nav variant="pills" className="admin-form__img-tabs mb-2">
              <Nav.Item>
                <Nav.Link
                  active={nguonAnh === 'file'}
                  onClick={() => doiNguonAnh('file')}
                >
                  Tải ảnh từ máy
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  active={nguonAnh === 'link'}
                  onClick={() => doiNguonAnh('link')}
                >
                  Dán link ảnh
                </Nav.Link>
              </Nav.Item>
            </Nav>

            <Row>
              <Col sm={7}>
                {nguonAnh === 'file' ? (
                  <Form.Control type="file" accept="image/*" onChange={handleFile} />
                ) : (
                  <Form.Control
                    type="url"
                    placeholder="https://example.com/anh.jpg"
                    value={linkAnh}
                    onChange={handleLinkAnh}
                  />
                )}
              </Col>
              <Col sm={5} className="d-flex align-items-center">
                {preview && !linkLoi && (
                  <Image
                    src={preview}
                    alt="preview"
                    rounded
                    className="admin-form__preview"
                    onError={() => setLinkLoi(true)}
                  />
                )}
                {linkLoi && (
                  <small className="text-danger">Không tải được ảnh từ link này</small>
                )}
              </Col>
            </Row>
          </Form.Group>

          <Row>
            <Col sm={6}>
              <Form.Group className="mb-3">
                <Form.Label>Thứ tự hiển thị</Form.Label>
                <Form.Control
                  type="number"
                  name="thu_tu"
                  value={form.thu_tu}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col sm={6} className="d-flex align-items-center">
              <Form.Check
                type="switch"
                id="trang_thai"
                name="trang_thai"
                label="Đang hoạt động"
                checked={form.trang_thai}
                onChange={handleChange}
              />
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={onHide} disabled={dangLuu}>Hủy</Button>
          <Button type="submit" className="btn-fruit-primary" disabled={dangLuu}>
            {dangLuu ? 'Đang lưu...' : dangSua ? 'Lưu thay đổi' : 'Thêm danh mục'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

export default DanhMucFormModal