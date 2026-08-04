import { useEffect, useState } from 'react'
import { Badge, Modal, Row, Col, Button } from 'react-bootstrap'
import { BiImage, BiLeaf, BiSolidStar } from 'react-icons/bi'

import { DINH_DUONG_CONFIG } from './constants'
import { giaField, badgeTrangThai } from './helpers'

const ChiTietModal = ({ show, onHide, sanPham }) => {
  const [anhChinh, setAnhChinh] = useState(0)

  useEffect(() => {
    if (show) setAnhChinh(0)
  }, [show, sanPham?._id])

  if (!sanPham) return null

  const gia = giaField(sanPham)
  const dd  = sanPham.dinh_duong || {}

  const danhSachAnh = (sanPham.hinh_anh || [])
    .map((a) => (typeof a === 'string' ? a : a?.url))
    .filter(Boolean)

  const anh = danhSachAnh[anhChinh] || danhSachAnh[0] || null

  const coCoDuLieu = DINH_DUONG_CONFIG.some(({ key }) => {
    const val = parseFloat(dd[key])
    return !isNaN(val) && val > 0
  })

  return (
    <Modal show={show} onHide={onHide} centered size="lg" scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Chi tiết sản phẩm</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Row className="g-4">
          <Col md={4}>
            <div style={{
              width: '100%', aspectRatio: '1', borderRadius: 12, overflow: 'hidden',
              background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {anh
                ? <img src={anh} alt={sanPham.ten_SP} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <BiImage size={48} color="#ccc" />
              }
            </div>
            {danhSachAnh.length > 1 && (
              <div className="d-flex gap-2 mt-2 flex-wrap">
                {danhSachAnh.map((src, i) => {
                  const dangChon = i === anhChinh
                  return (
                    <img
                      key={i}
                      src={src}
                      alt=""
                      onClick={() => setAnhChinh(i)}
                      style={{
                        width: 52, height: 52, objectFit: 'cover',
                        cursor: 'pointer',
                        opacity: dangChon ? 1 : .65,
                        border: dangChon ? '2px solid var(--color-primary)' : '1px solid #eee',
                        borderRadius: 8,
                      }}
                    />
                  )
                })}
              </div>
            )}
          </Col>

          <Col md={8}>
            <h5 className="fw-bold mb-1">{sanPham.ten_SP}</h5>
            {sanPham.slug && <div className="text-muted mb-2" style={{ fontSize: 13 }}>Slug: {sanPham.slug}</div>}

            <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
              <Badge bg={badgeTrangThai(sanPham).bg}>{badgeTrangThai(sanPham).label}</Badge>
              {sanPham.noi_bat && (
                <span className="badge d-flex align-items-center gap-1" style={{ background: '#fff3d6', color: '#a3690a' }}>
                  <BiSolidStar /> Nổi bật
                </span>
              )}
              {sanPham.ma_DM?.ten_DM && (
                <span className="badge" style={{ background: '#e8f5e9', color: '#2e7d32' }}>
                  {sanPham.ma_DM.ten_DM}
                </span>
              )}
            </div>

            <table style={{ width: '100%', fontSize: 14 }}>
              <tbody>
                <tr>
                  <td style={{ color: '#888', width: 130, paddingBottom: 6 }}>Giá bán</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)', paddingBottom: 6 }}>
                    {Number(gia).toLocaleString('vi-VN')} ₫/{sanPham.don_vi}
                  </td>
                </tr>
                {sanPham.gia_goc > 0 && sanPham.gia_goc > gia && (
                  <tr>
                    <td style={{ color: '#888', paddingBottom: 6 }}>Giá gốc</td>
                    <td style={{ textDecoration: 'line-through', color: '#aaa', paddingBottom: 6 }}>
                      {Number(sanPham.gia_goc).toLocaleString('vi-VN')} ₫
                      {sanPham.phan_tram_giam > 0 && (
                        <Badge bg="danger" className="ms-2">-{sanPham.phan_tram_giam}%</Badge>
                      )}
                    </td>
                  </tr>
                )}
                {/* Quy cách đóng gói - biết rõ 1 "hộp"/1 "chai" tương đương bao
                    nhiêu gram/ml, tránh mập mờ khi don_vi chỉ là nhãn chung chung. */}
                {sanPham.quy_cach && (
                  <tr>
                    <td style={{ color: '#888', paddingBottom: 6 }}>Quy cách</td>
                    <td style={{ paddingBottom: 6 }}>{sanPham.quy_cach} / {sanPham.don_vi}</td>
                  </tr>
                )}
                <tr>
                  <td style={{ color: '#888', paddingBottom: 6 }}>Tồn kho</td>
                  <td style={{ paddingBottom: 6 }}>{sanPham.so_luong_ton} {sanPham.don_vi}</td>
                </tr>
                {sanPham.xuat_xu && (
                  <tr>
                    <td style={{ color: '#888', paddingBottom: 6 }}>Xuất xứ</td>
                    <td style={{ paddingBottom: 6 }}>{sanPham.xuat_xu}</td>
                  </tr>
                )}
                {sanPham.ma_NCC?.ten_NCC && (
                  <tr>
                    <td style={{ color: '#888', paddingBottom: 6 }}>Nhà cung cấp</td>
                    <td style={{ paddingBottom: 6 }}>{sanPham.ma_NCC.ten_NCC}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {sanPham.mo_ta && (
              <div style={{ marginTop: 8, fontSize: 14, color: '#555' }}>{sanPham.mo_ta}</div>
            )}
          </Col>
        </Row>

        <hr className="my-4" />
        <div style={{
          background: '#f9fdf9', border: '1px solid #e0f0e0',
          borderRadius: 12, padding: '16px 20px',
        }}>
          <div className="d-flex align-items-center gap-2 mb-3">
            <BiLeaf color="var(--color-primary)" size={18} />
            <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
              Thông tin dinh dưỡng
            </span>
            <span className="text-muted ms-1" style={{ fontSize: 12 }}>(trên 100g sản phẩm)</span>
          </div>

          {!coCoDuLieu ? (
            <p className="text-muted mb-0" style={{ fontSize: 13 }}>
              Chưa có dữ liệu dinh dưỡng. Hệ thống sẽ tự động lấy từ USDA khi thêm sản phẩm.
            </p>
          ) : (
            <Row>
              <Col md={6}>
                <table style={{ width: '100%', fontSize: 14 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e0f0e0' }}>
                      <th style={{ paddingBottom: 8, color: '#666', fontWeight: 600, fontSize: 12 }}>Thành phần</th>
                      <th style={{ paddingBottom: 8, color: 'var(--color-primary)', fontWeight: 600, fontSize: 12, textAlign: 'right' }}>Giá trị</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DINH_DUONG_CONFIG.map(({ key, nhan }) => (
                      <tr key={key} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '7px 0', color: '#555' }}>{nhan}</td>
                        <td style={{ padding: '7px 0', fontWeight: 600, color: 'var(--color-primary)', textAlign: 'right' }}>
                          {dd[key] || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {dd.mo_ta_dd && (
                  <div style={{ marginTop: 8, fontSize: 12, color: '#888' }}>
                    Nguồn: {dd.mo_ta_dd}
                  </div>
                )}
              </Col>

              <Col md={6}>
                {dd.loi_ich?.length > 0 && (
                  <div className="mb-3">
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: 'var(--color-primary)' }}>
                      🌿 Lợi ích sức khỏe
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {dd.loi_ich.map((li, i) => (
                        <span key={i} style={{
                          background: '#e8f5e9', color: '#1b5e20',
                          borderRadius: 20, padding: '4px 10px', fontSize: 12, fontWeight: 500,
                        }}>✓ {li}</span>
                      ))}
                    </div>
                  </div>
                )}

                {dd.doi_tuong_phu_hop?.length > 0 && (
                  <div className="mb-3">
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#1565c0' }}>
                       Phù hợp với
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {dd.doi_tuong_phu_hop.map((dt, i) => (
                        <span key={i} style={{
                          background: '#e3f2fd', color: '#1565c0',
                          borderRadius: 20, padding: '4px 10px', fontSize: 12,
                        }}>{dt}</span>
                      ))}
                    </div>
                  </div>
                )}

                {dd.doi_tuong_han_che?.length > 0 && (
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#c62828' }}>
                       Nên hạn chế với
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {dd.doi_tuong_han_che.map((dt, i) => (
                        <span key={i} style={{
                          background: '#ffebee', color: '#c62828',
                          borderRadius: 20, padding: '4px 10px', fontSize: 12,
                        }}>{dt}</span>
                      ))}
                    </div>
                  </div>
                )}
              </Col>
            </Row>
          )}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="light" onClick={onHide}>Đóng</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ChiTietModal
