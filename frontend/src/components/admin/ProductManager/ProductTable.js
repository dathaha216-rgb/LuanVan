import { Badge, Table, Dropdown } from 'react-bootstrap'
import {
  BiImage, BiDotsVerticalRounded, BiInfoCircle, BiEdit, BiTrash,
  BiStar, BiSolidStar,
} from 'react-icons/bi'

import { giaField, anhDau, badgeTrangThai } from './helpers'


const ProductTable = ({
  dangTai, danhSachHienThi, tenDM,
  onXemChiTiet, onSua, onXoa, onToggleNoiBat,
}) => {
  return (
    <Table responsive hover className="admin-table">
      <thead>
        <tr>
          <th>Hình ảnh</th>
          <th>Tên sản phẩm</th>
          <th>Danh mục</th>
          <th>Giá (VNĐ)</th>
          <th>Kho</th>
          <th>Trạng thái</th>
          <th className="text-end">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {dangTai && (
          <tr><td colSpan={7} className="text-center py-4 text-muted">Đang tải...</td></tr>
        )}
        {!dangTai && danhSachHienThi.length === 0 && (
          <tr><td colSpan={7} className="text-center py-4 text-muted">Không có sản phẩm nào</td></tr>
        )}
        {!dangTai && danhSachHienThi.map(sp => {
          const { label, bg } = badgeTrangThai(sp)
          const anh = anhDau(sp)
          const gia = giaField(sp)
          return (
            <tr key={sp._id}>
              <td>
                <div className="admin-table__thumb" style={{ position: 'relative' }}>
                  {anh
                    ? <img src={anh} alt={sp.ten_SP} />
                    : <BiImage className="admin-table__thumb-placeholder" />}
                  {sp.noi_bat && (
                    <span
                      title="Sản phẩm nổi bật"
                      style={{
                        position: 'absolute', top: -6, left: -6,
                        width: 18, height: 18, borderRadius: '50%',
                        background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 0 1px #f0d060', color: '#f5a623', fontSize: 12,
                      }}
                    >
                      <BiSolidStar />
                    </span>
                  )}
                </div>
              </td>
              <td>
                <div className="admin-table__name d-flex align-items-center gap-1">
                  {sp.ten_SP}
                  <button
                    type="button"
                    onClick={() => onToggleNoiBat?.(sp)}
                    title={sp.noi_bat ? 'Bỏ đánh dấu nổi bật' : 'Đánh dấu nổi bật'}
                    style={{
                      border: 'none', background: 'transparent', padding: 2,
                      display: 'inline-flex', color: sp.noi_bat ? '#f5a623' : '#ccc', fontSize: 15,
                    }}
                  >
                    {sp.noi_bat ? <BiSolidStar /> : <BiStar />}
                  </button>
                </div>
                {sp.slug && <div className="admin-table__desc">/{sp.slug}</div>}
              </td>
              <td>
                <span className="badge" style={{ background: '#e8f5e9', color: '#2e7d32', fontWeight: 500, fontSize: 12 }}>
                  {tenDM(sp)}
                </span>
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <div style={{ fontWeight: 600 }}>{Number(gia).toLocaleString('vi-VN')}</div>
                {sp.gia_goc > 0 && sp.gia_goc > gia && (
                  <div style={{ fontSize: 12, color: '#aaa', textDecoration: 'line-through' }}>
                    {Number(sp.gia_goc).toLocaleString('vi-VN')}
                  </div>
                )}
                {sp.phan_tram_giam > 0 && (
                  <Badge bg="danger" style={{ fontSize: 10 }}>-{sp.phan_tram_giam}%</Badge>
                )}
              </td>
              <td>
                <span style={{
                  fontWeight: sp.so_luong_ton <= 10 ? 700 : 400,
                  color: sp.so_luong_ton === 0 ? 'var(--color-danger)'
                    : sp.so_luong_ton <= 10 ? 'var(--color-secondary)' : 'inherit',
                }}>
                  {sp.so_luong_ton} {sp.don_vi}
                </span>
                {sp.quy_cach && <div className="admin-table__desc">{sp.quy_cach}/{sp.don_vi}</div>}
              </td>
              <td><Badge bg={bg} className="admin-badge">{label}</Badge></td>
              <td className="text-end">
                <Dropdown align="end">
                  <Dropdown.Toggle as="button" className="admin-icon-btn admin-icon-btn--plain">
                    <BiDotsVerticalRounded />
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item onClick={() => onXemChiTiet(sp)}>
                      <BiInfoCircle className="me-2" /> Xem chi tiết
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => onToggleNoiBat?.(sp)}>
                      {sp.noi_bat
                        ? <><BiSolidStar className="me-2" style={{ color: '#f5a623' }} /> Bỏ đánh dấu nổi bật</>
                        : <><BiStar className="me-2" /> Đánh dấu nổi bật</>}
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={() => onSua(sp)}>
                      <BiEdit className="me-2" /> Sửa
                    </Dropdown.Item>
                    <Dropdown.Item className="text-danger" onClick={() => onXoa(sp)}>
                      <BiTrash className="me-2" /> Tắt kinh doanh
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </td>
            </tr>
          )
        })}
      </tbody>
    </Table>
  )
}

export default ProductTable