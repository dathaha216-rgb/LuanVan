import { Badge, Table } from 'react-bootstrap'
import { BiShow, BiPrinter } from 'react-icons/bi'

import { TRANG_THAI_CONFIG } from './constants'
import { formatTien, formatNgay, maDonRutGon, chuCaiDau, tomTatSanPham } from './helpers'


const OrderTable = ({ dangTai, danhSachHienThi, onXemChiTiet, onInHoaDon }) => {
  return (
    <Table responsive hover className="admin-table">
      <thead>
        <tr>
          <th>Mã đơn hàng</th>
          <th>Khách hàng</th>
          <th>Sản phẩm</th>
          <th>Tổng giá trị</th>
          <th>Ngày đặt</th>
          <th>Trạng thái</th>
          <th className="text-end">Hành động</th>
        </tr>
      </thead>
      <tbody>
        {dangTai && (
          <tr><td colSpan={7} className="text-center py-4 text-muted">Đang tải...</td></tr>
        )}
        {!dangTai && danhSachHienThi.length === 0 && (
          <tr><td colSpan={7} className="text-center py-4 text-muted">Không có đơn hàng nào</td></tr>
        )}
        {!dangTai && danhSachHienThi.map((dh) => {
          const { label, bg } = TRANG_THAI_CONFIG[dh.trang_thai_DH] || {}
          const hoTenKhach = dh.dia_chi_giao_hang?.ho_ten || dh.ma_ND?.ho_ten || 'Khách hàng'
          return (
            <tr key={dh._id}>
              <td className="fw-semibold">{maDonRutGon(dh._id)}</td>
              <td>
                <div className="d-flex align-items-center gap-2">
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: '#e8f5e9', color: '#2e7d32',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, flexShrink: 0,
                  }}>
                    {chuCaiDau(hoTenKhach)}
                  </div>
                  <div>
                    <div className="admin-table__name">{hoTenKhach}</div>
                    <div className="admin-table__desc">
                      {dh.ma_ND?.email || dh.dia_chi_giao_hang?.so_dien_thoai || ''}
                    </div>
                  </div>
                </div>
              </td>
              <td>
                <div style={{ maxWidth: 200 }}>{tomTatSanPham(dh.chi_tiet)}</div>
                <div className="admin-table__desc">{(dh.chi_tiet || []).length} loại mặt hàng</div>
              </td>
              <td className="fw-semibold" style={{ whiteSpace: 'nowrap' }}>
                {formatTien(dh.tong_thanh_toan)}
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>{formatNgay(dh.ngay_tao)}</td>
              <td>
                <Badge bg={bg || 'secondary'} className="admin-badge">{label || dh.trang_thai_DH}</Badge>
              </td>
              <td className="text-end">
                <div className="d-flex justify-content-end gap-2">
                  <button className="admin-icon-btn" title="Xem chi tiết" onClick={() => onXemChiTiet(dh)}>
                    <BiShow />
                  </button>
                  <button className="admin-icon-btn" title="In hóa đơn" onClick={() => onInHoaDon(dh)}>
                    <BiPrinter />
                  </button>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </Table>
  )
}

export default OrderTable