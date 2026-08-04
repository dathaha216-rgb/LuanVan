import { useEffect, useState } from 'react'
import { Modal, Badge, Button } from 'react-bootstrap'
import { BiUser, BiBot, BiArrowBack, BiTrash, BiChevronRight } from 'react-icons/bi'

import { formatNgay } from './constants'
import { aiService } from '../../../services/aiService'
import AIRichText from '../../ai/AIRichText'


const AIDetailModal = ({ show, onHide, nguoiDung, onXoaPhien }) => {
  const [phienDangXem, setPhienDangXem] = useState(null)
  const [cacLuot, setCacLuot] = useState([])
  const [dangTai, setDangTai] = useState(false)

  useEffect(() => {
    if (show) setPhienDangXem(null) 
  }, [show, nguoiDung])

  const xemChiTietPhien = async (phien) => {
    setPhienDangXem(phien)
    setDangTai(true)
    try {
      const res = await aiService.layChiTietPhienAdmin(phien.ma_phien)
      setCacLuot(res.data?.data || [])
    } catch {
      setCacLuot([])
    } finally {
      setDangTai(false)
    }
  }

  if (!nguoiDung) return null
  const hoTen = nguoiDung.ma_ND?.ho_ten || 'Người dùng đã xóa'

  return (
    <Modal show={show} onHide={onHide} centered size="lg" scrollable>
      <Modal.Header closeButton>
        <div>
          {phienDangXem ? (
            <>
              <Button variant="link" size="sm" className="p-0 mb-1 text-decoration-none" onClick={() => setPhienDangXem(null)}>
                <BiArrowBack className="me-1" /> Quay lại danh sách cuộc trò chuyện
              </Button>
              <Modal.Title as="div" style={{ fontSize: 18 }}>{phienDangXem.tieu_de}</Modal.Title>
            </>
          ) : (
            <>
              <Modal.Title>{hoTen}</Modal.Title>
              <small className="text-muted">
                {nguoiDung.ma_ND?.email} · {nguoiDung.so_cuoc_tro_chuyen} cuộc trò chuyện · {nguoiDung.so_luot} lượt hỏi
              </small>
            </>
          )}
        </div>
      </Modal.Header>

      <Modal.Body>
        {/* ── Danh sách các cuộc trò chuyện của người dùng ── */}
        {!phienDangXem && (
          <div className="d-flex flex-column gap-2">
            {nguoiDung.cuoc_tro_chuyen.map((phien) => (
              <div
                key={phien.ma_phien}
                onClick={() => xemChiTietPhien(phien)}
                className="d-flex align-items-center justify-content-between p-3 rounded-3"
                style={{ background: '#f8f9fa', cursor: 'pointer' }}
              >
                <div>
                  <div className="fw-semibold" style={{ fontSize: 14 }}>
                    {phien.tieu_de}
                    {phien.so_luot > 1 && (
                      <span className="text-muted fw-normal" style={{ fontSize: 12 }}> · {phien.so_luot} lượt hỏi</span>
                    )}
                  </div>
                  <div className="text-muted" style={{ fontSize: 12.5 }}>{formatNgay(phien.thoi_gian)}</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  {phien.sp_goi_y?.length > 0 && (
                    <Badge bg="light" text="dark" className="admin-badge">{phien.sp_goi_y.length} SP gợi ý</Badge>
                  )}
                  <button
                    className="admin-icon-btn" title="Xóa cuộc trò chuyện"
                    onClick={(e) => { e.stopPropagation(); onXoaPhien(phien) }}
                  >
                    <BiTrash />
                  </button>
                  <BiChevronRight color="#999" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Chi tiết 1 cuộc trò chuyện ── */}
        {phienDangXem && (
          <>
            {dangTai && <div className="text-center text-muted py-4">Đang tải...</div>}
            {!dangTai && cacLuot.map((ls, i) => (
              <div key={ls._id || i} className="ai-chat__turn mb-4">
                <div className="ai-chat__bubble ai-chat__bubble--user">
                  <span className="ai-chat__avatar ai-chat__avatar--user"><BiUser /></span>
                  <div className="ai-chat__bubble-text" style={{ whiteSpace: 'pre-wrap' }}>{ls.cau_hoi}</div>
                </div>

                <div className="ai-chat__bubble ai-chat__bubble--ai">
                  <span className="ai-chat__avatar ai-chat__avatar--ai"><BiBot /></span>
                  <div>
                    <div className="ai-chat__bubble-text"><AIRichText text={ls.tra_loi} /></div>
                    {ls.sp_goi_y?.length > 0 && (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {ls.sp_goi_y.map((sp) => (
                          <Badge key={sp._id} bg="light" text="dark" className="admin-badge">{sp.ten_SP}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="light" onClick={onHide}>Đóng</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default AIDetailModal