import { Table, Badge, Pagination } from 'react-bootstrap'
import { BiReceipt, BiSearchAlt } from 'react-icons/bi'

const fmt = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ'
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—'


const PhanTrang = ({ trang, tongSoTrang, onChuyenTrang }) => {
  if (tongSoTrang <= 1) return null
  const soTrang = Array.from({ length: tongSoTrang }, (_, i) => i + 1)
    .filter(s => s === 1 || s === tongSoTrang || Math.abs(s - trang) <= 1)

  return (
    <div className="admin-panel__pagination">
      <Pagination>
        <Pagination.Prev disabled={trang === 1} onClick={() => onChuyenTrang(trang - 1)}>Trước</Pagination.Prev>
        {soTrang.reduce((acc, s, i, arr) => {
          if (i > 0 && s - arr[i - 1] > 1) acc.push(<Pagination.Ellipsis key={`e${i}`} disabled />)
          acc.push(
            <Pagination.Item key={s} active={s === trang} onClick={() => onChuyenTrang(s)}>{s}</Pagination.Item>
          )
          return acc
        }, [])}
        <Pagination.Next disabled={trang === tongSoTrang} onClick={() => onChuyenTrang(trang + 1)}>Sau</Pagination.Next>
      </Pagination>
    </div>
  )
}

const PhieuNhapTable = ({
  danhSach = [], dangTai = false,
  trang = 1, tongSoTrang = 1, onChuyenTrang,
  onXemChiTiet,
}) => (
  <>
    <Table responsive hover className="admin-table">
      <thead>
        <tr>
          <th>Mã phiếu</th>
          <th>Nhà cung cấp</th>
          <th style={{ width: 120 }}>Ngày nhập</th>
          <th style={{ width: 110 }}>Ngày tạo phiếu</th>
          <th style={{ width: 90 }}>Số mặt hàng</th>
          <th style={{ width: 160 }}>Tổng tiền nhập</th>
          <th>Nhân viên</th>
          <th className="text-end" style={{ width: 110 }}>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {dangTai && (
          <tr>
            <td colSpan={8} className="text-center py-4 text-muted">
              <span className="spinner-border spinner-border-sm me-2" />Đang tải phiếu nhập...
            </td>
          </tr>
        )}
        {!dangTai && danhSach.length === 0 && (
          <tr>
            <td colSpan={8} className="text-center py-5 text-muted">
              <BiReceipt size={32} className="d-block mx-auto mb-2 opacity-50" />
              Chưa có phiếu nhập nào
            </td>
          </tr>
        )}
        {!dangTai && danhSach.map(phieu => (
          <tr key={phieu._id}>
            <td>
              <code className="text-muted" style={{ fontSize: 11 }}>
                #{phieu._id?.slice(-8).toUpperCase()}
              </code>
            </td>
            <td>
              <div className="admin-table__name">{phieu.ma_NCC?.ten_NCC || '—'}</div>
              {phieu.ma_NCC?.sdt && (
                <div className="admin-table__desc">{phieu.ma_NCC.sdt}</div>
              )}
            </td>
            <td>
              <span className="small">{fmtDate(phieu.ngay_nhap)}</span>
            </td>
            <td>
              <span className="small text-muted">{fmtDate(phieu.ngay_tao_phieu || phieu.createdAt)}</span>
            </td>
            <td className="text-center">
              <Badge bg="light" text="dark" className="admin-badge fw-semibold">
                {phieu.chi_tiet?.length || 0} mặt hàng
              </Badge>
            </td>
            <td>
              <span className="fw-semibold" style={{ color: 'var(--color-primary)' }}>
                {fmt(phieu.tong_tien_nhap)}
              </span>
            </td>
            <td>
              <span className="small">{phieu.ma_ND?.ho_ten || '—'}</span>
            </td>
            <td className="text-end">
              <button
                className="admin-icon-btn"
                title="Xem chi tiết"
                onClick={() => onXemChiTiet?.(phieu)}
                style={{ width: 'auto', paddingInline: 10, gap: 4 }}
              >
                <BiSearchAlt size={15} />
                <span style={{ fontSize: 12 }}>Chi tiết</span>
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>

    <PhanTrang trang={trang} tongSoTrang={tongSoTrang} onChuyenTrang={onChuyenTrang} />
  </>
)

export default PhieuNhapTable
