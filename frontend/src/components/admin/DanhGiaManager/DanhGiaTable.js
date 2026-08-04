import { useState, Fragment } from 'react'
import { Badge, Table, Pagination } from 'react-bootstrap'
import { BiSolidStar, BiCommentDetail, BiShow, BiHide, BiTrash, BiDetail, BiReceipt } from 'react-icons/bi'

import { formatNgay, rutGon, chuCaiDau } from './constants'

const SaoHienThi = ({ diem }) => (
  <div className="d-flex align-items-center gap-1" style={{ color: '#f5a623' }}>
    <BiSolidStar />
    <span className="fw-semibold" style={{ color: '#212529' }}>{diem}</span>
  </div>
)

// Gom các đánh giá cùng 1 đơn hàng lại gần nhau (giữ nguyên thứ tự xuất hiện
// đầu tiên trong danh sách đã sort -ngay_tao, nên vẫn ưu tiên đơn mới nhất
// lên trên - chỉ "kéo" các dòng cùng đơn về gần nhau thay vì rải rác).
const nhomTheoDonHang = (list) => {
  const map = new Map()
  const thuTu = []
  list.forEach((dg) => {
    const key = dg.ma_DH || dg._id
    if (!map.has(key)) { map.set(key, []); thuTu.push(key) }
    map.get(key).push(dg)
  })
  return thuTu.map((key) => ({ key, items: map.get(key) }))
}

const DanhGiaTable = ({
  dangTai, danhSachHienThi,
  onAnHien, onXoa, onXemChiTiet,
  trang, setTrang, tongSoTrang,
}) => {

  const [anhLoi, setAnhLoi] = useState(new Set())

  return (
    <>
      <Table responsive hover className="admin-table admin-table--danh-gia">
        <thead>
          <tr>
            <th>Khách hàng</th>
            <th>Sản phẩm</th>
            <th>Đánh giá</th>
            <th>Trạng thái</th>
            <th>Ngày</th>
            <th className="text-end">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {dangTai && <tr><td colSpan={6} className="text-center py-4 text-muted">Đang tải...</td></tr>}
          {!dangTai && danhSachHienThi.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center py-5 text-muted">
                <BiCommentDetail size={32} className="d-block mx-auto mb-2 opacity-50" />
                Không có đánh giá nào phù hợp
              </td>
            </tr>
          )}
          {!dangTai && nhomTheoDonHang(danhSachHienThi).map(({ key, items }, gIdx) => (
            <Fragment key={key}>
              {gIdx > 0 && (
                <tr className="admin-table__group-spacer" aria-hidden="true">
                  <td colSpan={6} />
                </tr>
              )}
              <tr className="admin-table__group-header">
                <td colSpan={6}>
                  <BiReceipt /> Đơn #{String(key).slice(-6).toUpperCase()}
                  {items.length > 1 && ` · ${items.length} sản phẩm được đánh giá`}
                </td>
              </tr>
              {items.map((dg, iIdx) => {
                const hoTen = dg.ma_ND?.ho_ten || 'Người dùng đã xóa'
                const laDongCuoi = iIdx === items.length - 1
                return (
                  <tr key={dg._id} className={laDongCuoi ? 'admin-table__group-row admin-table__group-row--last' : 'admin-table__group-row'}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: '#e8f5e9', color: '#2e7d32',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, flexShrink: 0,
                          overflow: 'hidden',
                        }}>
                          {dg.ma_ND?.anh_dai_dien && !anhLoi.has(dg._id) ? (
                            <img
                              src={dg.ma_ND.anh_dai_dien}
                              alt={hoTen}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={() => setAnhLoi(prev => new Set(prev).add(dg._id))}
                            />
                          ) : (
                            chuCaiDau(hoTen)
                          )}
                        </div>
                        <div>
                          <div className="admin-table__name">{hoTen}</div>
                          <div className="admin-table__desc">{dg.ma_ND?.email || ''}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="admin-table__name">{dg.ma_SP?.ten_SP || 'Sản phẩm đã xóa'}</span>
                    </td>
                    <td style={{ maxWidth: 280 }}>
                      <SaoHienThi diem={dg.diem} />
                      {dg.binh_luan && (
                        <div className="admin-table__desc mt-1">{rutGon(dg.binh_luan, 90)}</div>
                      )}
                    </td>
                    <td>
                      <Badge bg={dg.an_hien ? 'success' : 'secondary'} className="admin-badge">
                        {dg.an_hien ? 'Đang hiển thị' : 'Đã ẩn'}
                      </Badge>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatNgay(dg.ngay_tao)}</td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <button className="admin-icon-btn" title="Xem chi tiết" onClick={() => onXemChiTiet(dg)}>
                          <BiDetail />
                        </button>
                        <button
                          className="admin-icon-btn"
                          title={dg.an_hien ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
                          onClick={() => onAnHien(dg)}
                        >
                          {dg.an_hien ? <BiHide /> : <BiShow />}
                        </button>
                        <button className="admin-icon-btn" title="Xóa vĩnh viễn" onClick={() => onXoa(dg)}>
                          <BiTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </Fragment>
          ))}
        </tbody>
      </Table>

      {tongSoTrang > 1 && (
        <div className="admin-panel__pagination">
          <Pagination>
            <Pagination.Prev disabled={trang === 1} onClick={() => setTrang(trang - 1)}>Trước</Pagination.Prev>
            {Array.from({ length: tongSoTrang }, (_, i) => i + 1)
              .filter((s) => s === 1 || s === tongSoTrang || Math.abs(s - trang) <= 1)
              .reduce((acc, s, i, arr) => {
                if (i > 0 && s - arr[i - 1] > 1) acc.push('...')
                acc.push(s); return acc
              }, [])
              .map((s, i) => (s === '...'
                ? <Pagination.Ellipsis key={i} disabled />
                : <Pagination.Item key={s} active={s === trang} onClick={() => setTrang(s)}>{s}</Pagination.Item>
              ))}
            <Pagination.Next disabled={trang === tongSoTrang} onClick={() => setTrang(trang + 1)}>Sau</Pagination.Next>
          </Pagination>
        </div>
      )}
    </>
  )
}

export default DanhGiaTable