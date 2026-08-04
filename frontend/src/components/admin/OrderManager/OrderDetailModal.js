import { useEffect, useState } from 'react'
import { Modal, Row, Col, Badge, Button, Form, Table } from 'react-bootstrap'
import { BiPrinter, BiImage } from 'react-icons/bi'

import {
  TRANG_THAI_CONFIG, CAC_TRANG_THAI,
  TRANG_THAI_THANH_TOAN_CONFIG, PHUONG_THUC_THANH_TOAN_LABEL,
} from './constants'
import { formatTien, formatNgay, maDonRutGon } from './helpers'

const diaChiDayDu = (dc) => {
  if (!dc) return '—'
  return [dc.dia_chi, dc.phuong_xa, dc.quan_huyen, dc.tinh_thanh].filter(Boolean).join(', ')
}

const OrderDetailModal = ({
  show, onHide, donHang, onCapNhatTrangThai, dangCapNhat, onInHoaDon,
  onDanhDauDaThanhToan, dangDanhDauThanhToan,
}) => {
  const [trangThaiChon, setTrangThaiChon] = useState('')

  useEffect(() => {
    if (donHang) setTrangThaiChon(donHang.trang_thai_DH)
  }, [donHang])

  if (!donHang) return null

  const tt = TRANG_THAI_CONFIG[donHang.trang_thai_DH] || {}
  const ttThanhToan = TRANG_THAI_THANH_TOAN_CONFIG[donHang.trang_thai_thanh_toan] || {}
  const daThayDoiTrangThai = trangThaiChon !== donHang.trang_thai_DH


  const coTheDanhDauThanhToan =
    donHang.phuong_thuc_thanh_toan === 'tien_mat' && donHang.trang_thai_thanh_toan !== 'da_thanh_toan'

  return (
    <Modal show={show} onHide={onHide} centered size="lg" scrollable>
      <Modal.Header closeButton>
        <div>
          <Modal.Title>Chi tiết đơn hàng {maDonRutGon(donHang._id)}</Modal.Title>
          <small className="text-muted">Đặt lúc {formatNgay(donHang.ngay_tao)}</small>
        </div>
      </Modal.Header>

      <Modal.Body>
        <Row className="g-4 mb-3">
          {/* ── Thông tin khách hàng ── */}
          <Col md={6}>
            <p className="fw-bold mb-2" style={{ color: 'var(--color-primary)', fontSize: 13 }}>
              THÔNG TIN GIAO HÀNG
            </p>
            <div style={{ fontSize: 14 }}>
              <div><span className="text-muted">Tên: </span><span className="fw-semibold">{donHang.dia_chi_giao_hang?.ho_ten || donHang.ma_ND?.ho_ten}</span></div>
              <div><span className="text-muted">Điện thoại: </span>{donHang.dia_chi_giao_hang?.so_dien_thoai}</div>
              <div><span className="text-muted">Email: </span>{donHang.ma_ND?.email}</div>
              <div className="mt-1"><span className="text-muted">Địa chỉ: </span>{diaChiDayDu(donHang.dia_chi_giao_hang)}</div>
            </div>
            {donHang.ghi_chu && (
              <div className="mt-2" style={{ fontSize: 13 }}>
                <span className="text-muted">Ghi chú: </span>{donHang.ghi_chu}
              </div>
            )}
          </Col>

          {/* ── Trạng thái & thanh toán ── */}
          <Col md={6}>
            <p className="fw-bold mb-2" style={{ color: 'var(--color-primary)', fontSize: 13 }}>
              TRẠNG THÁI ĐƠN HÀNG
            </p>
            <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
              <Badge bg={tt.bg || 'secondary'}>{tt.label || donHang.trang_thai_DH}</Badge>
              <Badge bg={ttThanhToan.bg || 'secondary'}>{ttThanhToan.label || donHang.trang_thai_thanh_toan}</Badge>
              {coTheDanhDauThanhToan && (
                <Button
                  size="sm"
                  variant="outline-success"
                  disabled={dangDanhDauThanhToan}
                  onClick={() => onDanhDauDaThanhToan(donHang._id)}
                >
                  {dangDanhDauThanhToan ? 'Đang lưu...' : 'Đánh dấu đã thu tiền'}
                </Button>
              )}
            </div>
            <div className="text-muted mb-3" style={{ fontSize: 13 }}>
              Phương thức: {PHUONG_THUC_THANH_TOAN_LABEL[donHang.phuong_thuc_thanh_toan] || donHang.phuong_thuc_thanh_toan}
            </div>

            <Form.Label style={{ fontSize: 13 }} className="fw-semibold">Cập nhật trạng thái xử lý</Form.Label>
            <div className="d-flex gap-2">
              <Form.Select
                size="sm"
                value={trangThaiChon}
                onChange={(e) => setTrangThaiChon(e.target.value)}
                disabled={['da_huy', 'giao_that_bai'].includes(donHang.trang_thai_DH)}
              >
                {CAC_TRANG_THAI.map((key) => (
                  <option key={key} value={key}>{TRANG_THAI_CONFIG[key].label}</option>
                ))}
              </Form.Select>
              <Button
                size="sm"
                className="btn-fruit-primary"
                style={{ whiteSpace: 'nowrap' }}
                disabled={!daThayDoiTrangThai || dangCapNhat}
                onClick={() => onCapNhatTrangThai(donHang._id, trangThaiChon)}
              >
                {dangCapNhat ? 'Đang lưu...' : 'Lưu'}
              </Button>
            </div>
          </Col>
        </Row>

        {/* ── Danh sách sản phẩm ── */}
        <p className="fw-bold mb-2" style={{ color: 'var(--color-primary)', fontSize: 13 }}>
          SẢN PHẨM ({(donHang.chi_tiet || []).length})
        </p>
        <Table size="sm" borderless responsive className="mb-3">
          <thead>
            <tr className="text-muted" style={{ fontSize: 12, borderBottom: '1px solid #eee' }}>
              <th>Sản phẩm</th>
              <th className="text-end">Đơn giá</th>
              <th className="text-end">SL</th>
              <th className="text-end">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {(donHang.chi_tiet || []).map((ct, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #f5f5f5' }}>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <div style={{
                      width: 48, height: 48, borderRadius: 8, overflow: 'hidden',
                      background: '#f5f5f5', border: '1px solid #eee',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {ct.hinh_anh
                        ? <img src={ct.hinh_anh} alt={ct.ten_SP} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <BiImage size={20} color="#ccc" />}
                    </div>
                    <span>{ct.ten_SP}</span>
                  </div>
                </td>
                <td className="text-end">{formatTien(ct.gia)}/{ct.don_vi}</td>
                <td className="text-end">{ct.so_luong}</td>
                <td className="text-end fw-semibold">{formatTien(ct.thanh_tien)}</td>
              </tr>
            ))}
          </tbody>
        </Table>

        {/* ── Tổng kết ── */}
        <div className="ms-auto" style={{ maxWidth: 280, fontSize: 14 }}>
          <div className="d-flex justify-content-between mb-1">
            <span className="text-muted">Tổng tiền hàng</span>
            <span>{formatTien(donHang.tong_tien_hang)}</span>
          </div>
          {donHang.so_tien_duoc_giam > 0 && (
            <div className="d-flex justify-content-between mb-1">
              <span className="text-muted">Giảm giá</span>
              <span className="text-danger">-{formatTien(donHang.so_tien_duoc_giam)}</span>
            </div>
          )}
          <div className="d-flex justify-content-between mb-1">
            <span className="text-muted">Phí giao hàng</span>
            <span>{donHang.phi_giao_hang > 0 ? formatTien(donHang.phi_giao_hang) : 'Miễn phí'}</span>
          </div>
          <hr className="my-2" />
          <div className="d-flex justify-content-between fw-bold" style={{ fontSize: 16 }}>
            <span>Tổng thanh toán</span>
            <span style={{ color: 'var(--color-primary)' }}>{formatTien(donHang.tong_thanh_toan)}</span>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="light" onClick={onHide}>Đóng</Button>
        <Button variant="outline-secondary" onClick={() => onInHoaDon(donHang)}>
          <BiPrinter className="me-1" /> In hóa đơn
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default OrderDetailModal