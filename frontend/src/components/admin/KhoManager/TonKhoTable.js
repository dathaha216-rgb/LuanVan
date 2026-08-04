import { Table, Badge, Pagination } from 'react-bootstrap'
import { BiImage, BiPackage } from 'react-icons/bi'


const phanLoaiTonKho = (so_luong_ton) => {
  if (so_luong_ton === 0)   return { variant: 'danger',  label: 'Hết hàng',  cls: 'text-danger' }
  if (so_luong_ton <= 10)   return { variant: 'warning', label: 'Sắp hết',   cls: 'text-warning' }
  if (so_luong_ton <= 40)   return { variant: 'info',    label: 'Còn ít',    cls: 'text-info' }
  return                           { variant: 'success', label: 'Còn hàng',  cls: 'text-success' }
}


const TonKhoBadge = ({ soLuong }) => {
  const { variant, label } = phanLoaiTonKho(soLuong)
  return (
    <div className="d-flex align-items-center gap-2">
      <span className="fw-semibold" style={{ minWidth: 36 }}>{soLuong}</span>
      <Badge bg={variant} className="admin-badge">{label}</Badge>
    </div>
  )
}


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

const TonKhoTable = ({
  danhSach = [], dangTai = false,
  trang = 1, tongSoTrang = 1, onChuyenTrang,
}) => (
  <>
    <Table responsive hover className="admin-table">
      <thead>
        <tr>
          <th style={{ width: 60 }}>Ảnh</th>
          <th>Tên sản phẩm</th>
          <th>Danh mục</th>
          <th style={{ width: 160 }}>Tồn kho</th>
          <th style={{ width: 110 }}>Giá vốn TB</th>
          <th style={{ width: 90 }}>Đơn vị</th>
          <th style={{ width: 80 }}>Trạng thái SP</th>
        </tr>
      </thead>
      <tbody>
        {dangTai && (
          <tr>
            <td colSpan={7} className="text-center py-4 text-muted">
              <span className="spinner-border spinner-border-sm me-2" />Đang tải dữ liệu tồn kho...
            </td>
          </tr>
        )}
        {!dangTai && danhSach.length === 0 && (
          <tr>
            <td colSpan={7} className="text-center py-5 text-muted">
              <BiPackage size={32} className="d-block mx-auto mb-2 opacity-50" />
              Không có sản phẩm nào trong kho
            </td>
          </tr>
        )}
        {!dangTai && danhSach.map(sp => {
          const anhDau = sp.hinh_anh?.[0]?.url || sp.hinh_anh?.[0] || null
          return (
            <tr key={sp._id}>
              <td>
                <div className="admin-table__thumb">
                  {anhDau
                    ? <img src={anhDau} alt={sp.ten_SP} />
                    : <BiImage className="admin-table__thumb-placeholder" />}
                </div>
              </td>
              <td>
                <div className="admin-table__name">{sp.ten_SP}</div>
                <div className="admin-table__desc">{sp._id}</div>
              </td>
              <td>
                <span className="text-muted small">{sp.ma_DM?.ten_DM || '—'}</span>
              </td>
              <td>
                <TonKhoBadge soLuong={sp.so_luong_ton} />
              </td>
              <td>
                <span className="small fw-semibold" style={{ color: 'var(--color-primary)' }}>
                  {sp.gia_von ? Number(sp.gia_von).toLocaleString('vi-VN') + 'đ' : '—'}
                </span>
              </td>
              <td>
                <span className="text-muted small">{sp.don_vi}</span>
              </td>
              <td>
                <Badge bg={sp.trang_thai ? 'success' : 'secondary'} className="admin-badge">
                  {sp.trang_thai ? 'Đang bán' : 'Ẩn'}
                </Badge>
              </td>
            </tr>
          )
        })}
      </tbody>
    </Table>

    <PhanTrang trang={trang} tongSoTrang={tongSoTrang} onChuyenTrang={onChuyenTrang} />
  </>
)

export default TonKhoTable
