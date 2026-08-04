import { useState, useEffect } from 'react'
import { Modal, Table, Badge, Spinner } from 'react-bootstrap'
import { BiReceipt, BiUser, BiStore, BiCalendar } from 'react-icons/bi'
import API from '../../../services/api'

const fmt = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ'
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'

const ChiTietPhieuNhapModal = ({ show, onHide, phieuId }) => {
  const [phieu, setPhieu]   = useState(null)
  const [dangTai, setDangTai] = useState(false)

  useEffect(() => {
    if (!show || !phieuId) return
    setDangTai(true)
    API.get(`/phieu-nhap/${phieuId}`)
      .then(r => setPhieu(r.data.data))
      .catch(() => setPhieu(null))
      .finally(() => setDangTai(false))
  }, [show, phieuId])

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center gap-2">
          <BiReceipt size={20} style={{ color: 'var(--color-primary)' }} />
          Chi tiết phiếu nhập
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {dangTai && (
          <div className="text-center py-5">
            <Spinner animation="border" style={{ color: 'var(--color-primary)' }} />
            <p className="text-muted mt-2">Đang tải...</p>
          </div>
        )}

        {!dangTai && !phieu && (
          <p className="text-center text-muted py-4">Không tải được dữ liệu phiếu nhập.</p>
        )}

        {!dangTai && phieu && (
          <>
            {/* Thông tin header */}
            <div className="row g-3 mb-4">
              <div className="col-sm-6">
                <div className="p-3 rounded-3" style={{ background: '#f4f6f5', border: '1px solid var(--color-border)' }}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <BiStore style={{ color: 'var(--color-primary)' }} />
                    <span className="fw-semibold small">Nhà cung cấp</span>
                  </div>
                  <div className="admin-table__name">{phieu.ma_NCC?.ten_NCC || '—'}</div>
                  {phieu.ma_NCC?.nguoi_dai_dien && (
                    <div className="small text-muted">ĐD: {phieu.ma_NCC.nguoi_dai_dien}</div>
                  )}
                  {phieu.ma_NCC?.sdt && (
                    <div className="small text-muted">{phieu.ma_NCC.sdt}</div>
                  )}
                </div>
              </div>

              <div className="col-sm-6">
                <div className="p-3 rounded-3" style={{ background: '#f4f6f5', border: '1px solid var(--color-border)' }}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <BiCalendar style={{ color: 'var(--color-primary)' }} />
                    <span className="fw-semibold small">Thông tin phiếu</span>
                  </div>
                  <div className="small mb-1">
                    <span className="text-muted me-1">Mã phiếu:</span>
                    <code>#{phieu._id?.slice(-8).toUpperCase()}</code>
                  </div>
                  <div className="small mb-1">
                    <span className="text-muted me-1">Ngày nhập thực tế:</span>
                    <span className="fw-semibold">{fmtDate(phieu.ngay_nhap)}</span>
                  </div>
                  <div className="small mb-1">
                    <span className="text-muted me-1">Ngày tạo phiếu:</span>
                    <span>{fmtDate(phieu.ngay_tao_phieu || phieu.createdAt)}</span>
                  </div>
                  <div className="d-flex align-items-center gap-1 small mt-2">
                    <BiUser size={13} className="text-muted" />
                    <span className="text-muted">Nhân viên:</span>
                    <span className="fw-semibold">{phieu.ma_ND?.ho_ten || '—'}</span>
                  </div>
                </div>
              </div>

              {phieu.ghi_chu && (
                <div className="col-12">
                  <div className="small rounded-3 p-3"
                    style={{ background: '#fffde7', border: '1px solid #ffe082' }}>
                    <span className="fw-semibold me-2">📝 Ghi chú:</span>
                    {phieu.ghi_chu}
                  </div>
                </div>
              )}
            </div>

            {/* Bảng chi tiết */}
            <h6 className="fw-bold mb-2" style={{ color: 'var(--color-text)' }}>
              Chi tiết hàng nhập ({phieu.chi_tiet?.length || 0} mặt hàng)
            </h6>
            <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <Table responsive hover className="admin-table mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Tên sản phẩm</th>
                    <th style={{ width: 110 }}>Số lượng nhập</th>
                    <th style={{ width: 130 }}>Đơn giá nhập</th>
                    <th style={{ width: 130 }}>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {(phieu.chi_tiet || []).map((ct, i) => (
                    <tr key={i}>
                      <td className="text-muted small">{i + 1}</td>
                      <td>
                        <div className="admin-table__name">{ct.ten_SP || ct.ma_SP?.ten_SP || '—'}</div>
                        {ct.ma_SP?.don_vi && (
                          <div className="admin-table__desc">Đơn vị: {ct.ma_SP.don_vi}</div>
                        )}
                      </td>
                      <td>
                        <Badge bg="light" text="dark" className="admin-badge fw-semibold">
                          {ct.so_luong_nhap}
                        </Badge>
                      </td>
                      <td className="small">{fmt(ct.gia_nhap)}</td>
                      <td className="fw-semibold" style={{ color: 'var(--color-primary)' }}>
                        {fmt(ct.thanh_tien)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#f4f6f5' }}>
                    <td colSpan={4} className="text-end fw-bold py-3">Tổng tiền nhập kho:</td>
                    <td className="fw-bold py-3" style={{ color: 'var(--color-primary)', fontSize: 15 }}>
                      {fmt(phieu.tong_tien_nhap)}
                    </td>
                  </tr>
                </tfoot>
              </Table>
            </div>
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button className="btn btn-light" onClick={onHide}>Đóng</button>
      </Modal.Footer>
    </Modal>
  )
}

export default ChiTietPhieuNhapModal
