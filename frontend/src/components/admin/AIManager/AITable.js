import { Badge, Table, Pagination } from 'react-bootstrap'
import { BiShow, BiBot } from 'react-icons/bi'

import { formatNgay, chuCaiDau } from './constants'

const AITable = ({
  dangTai, danhSachHienThi,
  onXemChiTiet,
  trang, setTrang, tongSoTrang,
}) => {
  return (
    <>
      <Table responsive hover className="admin-table">
        <thead>
          <tr>
            <th>Người dùng</th>
            <th>Hoạt động</th>
            <th>Sản phẩm gợi ý</th>
            <th>Gần nhất</th>
            <th className="text-end">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {dangTai && <tr><td colSpan={5} className="text-center py-4 text-muted">Đang tải...</td></tr>}
          {!dangTai && danhSachHienThi.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center py-5 text-muted">
                <BiBot size={32} className="d-block mx-auto mb-2 opacity-50" />
                Chưa có lượt tư vấn AI nào
              </td>
            </tr>
          )}
          {!dangTai && danhSachHienThi.map((nd) => {
            const hoTen = nd.ma_ND?.ho_ten || 'Người dùng đã xóa'
            const key = nd.ma_ND?._id || hoTen
            return (
              <tr key={key} style={{ cursor: 'pointer' }} onClick={() => onXemChiTiet(nd)}>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%',
                      background: '#e8f5e9', color: '#2e7d32',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, flexShrink: 0,
                    }}>
                      {chuCaiDau(hoTen)}
                    </div>
                    <div>
                      <div className="admin-table__name">{hoTen}</div>
                      <div className="admin-table__desc">{nd.ma_ND?.email || ''}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="admin-table__name">{nd.so_cuoc_tro_chuyen} cuộc trò chuyện</div>
                  <div className="admin-table__desc">{nd.so_luot} lượt hỏi tổng cộng</div>
                </td>
                <td>
                  {nd.sp_goi_y?.length > 0 ? (
                    <div className="d-flex flex-wrap gap-1" style={{ maxWidth: 200 }}>
                      {nd.sp_goi_y.slice(0, 2).map((sp) => (
                        <Badge key={sp._id} bg="light" text="dark" className="admin-badge">{sp.ten_SP}</Badge>
                      ))}
                      {nd.sp_goi_y.length > 2 && (
                        <Badge bg="light" text="dark" className="admin-badge">+{nd.sp_goi_y.length - 2}</Badge>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted small">—</span>
                  )}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{formatNgay(nd.thoi_gian)}</td>
                <td className="text-end">
                  <button
                    className="admin-icon-btn" title="Xem chi tiết"
                    onClick={(e) => { e.stopPropagation(); onXemChiTiet(nd) }}
                  >
                    <BiShow />
                  </button>
                </td>
              </tr>
            )
          })}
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

export default AITable