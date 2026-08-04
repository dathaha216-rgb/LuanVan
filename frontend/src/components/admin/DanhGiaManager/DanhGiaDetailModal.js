import { Modal, Badge, Button } from 'react-bootstrap'
import { BiSolidStar, BiImage } from 'react-icons/bi'

import { formatNgay, chuCaiDau } from './constants'

// 1 dòng "★★★★☆ 4/5 (nhãn)" dùng chung cho cả 3 tiêu chí (chất lượng/dịch
// vụ/giao hàng) để đồng bộ định dạng thay vì 1 dòng to + 1 dòng chữ nhỏ.
const DongSao = ({ diem, nhan, to }) => (
  <div className="d-flex align-items-center gap-2" style={{ color: '#f5a623', marginBottom: to ? 0 : 6 }}>
    {Array.from({ length: 5 }, (_, i) => (
      <BiSolidStar key={i} color={i < diem ? '#f5a623' : '#e0e0e0'} size={to ? 20 : 16} />
    ))}
    <span className={to ? 'fw-semibold ms-1' : 'ms-1'} style={{ color: '#212529', fontSize: to ? 15 : 13.5 }}>
      {diem} / 5 {nhan && `(${nhan})`}
    </span>
  </div>
)

// Hiển thị TOÀN BỘ nội dung đánh giá (không cắt ngắn như trong bảng) - dùng
// đúng dữ liệu đã có sẵn từ dòng bảng, không cần gọi thêm API.
const DanhGiaDetailModal = ({ show, onHide, danhGia, onAnHien, onXoa }) => {
  if (!danhGia) return null

  const hoTen = danhGia.ma_ND?.ho_ten || 'Người dùng đã xóa'
  const anhSP = danhGia.ma_SP?.hinh_anh
  const anhDauTien = Array.isArray(anhSP) && anhSP.length > 0
    ? (typeof anhSP[0] === 'string' ? anhSP[0] : anhSP[0]?.url)
    : null

  return (
    <Modal show={show} onHide={onHide} centered size="lg" scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Chi tiết đánh giá</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
          <div className="d-flex align-items-center gap-2">
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: '#e8f5e9', color: '#2e7d32',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, flexShrink: 0, overflow: 'hidden',
            }}>
              {danhGia.ma_ND?.anh_dai_dien ? (
                <img
                  src={danhGia.ma_ND.anh_dai_dien}
                  alt={hoTen}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.target.style.display = 'none' }}
                />
              ) : chuCaiDau(hoTen)}
            </div>
            <div>
              <div className="fw-semibold">{hoTen}</div>
              <div className="text-muted" style={{ fontSize: 12.5 }}>{danhGia.ma_ND?.email || ''}</div>
            </div>
          </div>

          <Badge bg={danhGia.an_hien ? 'success' : 'secondary'} className="admin-badge">
            {danhGia.an_hien ? 'Đang hiển thị' : 'Đã ẩn'}
          </Badge>
        </div>

        <hr />

        <div className="d-flex align-items-center gap-3 mb-3">
          <div style={{
            width: 52, height: 52, borderRadius: 8, overflow: 'hidden', flexShrink: 0,
            background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {anhDauTien
              ? <img src={anhDauTien} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <BiImage color="#ccc" />}
          </div>
          <div>
            <div className="text-muted" style={{ fontSize: 12 }}>Sản phẩm được đánh giá</div>
            <div className="fw-semibold">{danhGia.ma_SP?.ten_SP || 'Sản phẩm đã xóa'}</div>
          </div>
        </div>

        <DongSao diem={danhGia.diem} nhan="chất lượng sản phẩm" to />
        <DongSao diem={danhGia.diem_dich_vu ?? danhGia.diem} nhan="dịch vụ người bán" />
        <DongSao diem={danhGia.diem_giao_hang ?? danhGia.diem} nhan="tốc độ giao hàng" />

        <div className="p-3 rounded-3 mt-2" style={{ background: '#f8f9fa', fontSize: 14.5, whiteSpace: 'pre-wrap' }}>
          {danhGia.binh_luan || <span className="text-muted fst-italic">Khách hàng không để lại bình luận, chỉ đánh giá số sao.</span>}
        </div>

        {danhGia.hinh_anh?.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mt-3">
            {danhGia.hinh_anh.map((h, i) => (
              <a key={i} href={h.url} target="_blank" rel="noreferrer">
                <img
                  src={h.url} alt=""
                  style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover' }}
                />
              </a>
            ))}
          </div>
        )}

        <div className="text-muted mt-3" style={{ fontSize: 12.5 }}>
          Đánh giá lúc {formatNgay(danhGia.ngay_tao)}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="light" onClick={onHide}>Đóng</Button>
        <Button variant={danhGia.an_hien ? 'outline-secondary' : 'outline-success'} onClick={() => onAnHien(danhGia)}>
          {danhGia.an_hien ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
        </Button>
        <Button variant="outline-danger" onClick={() => onXoa(danhGia)}>Xóa vĩnh viễn</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default DanhGiaDetailModal
