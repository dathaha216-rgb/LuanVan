import { Link } from 'react-router-dom'
import { Badge, Table } from 'react-bootstrap'
import { BiReceipt } from 'react-icons/bi'

import { TRANG_THAI_CONFIG } from '../OrderManager/constants'
import { formatTien, formatNgay, maDonRutGon, tomTatSanPham } from '../OrderManager/helpers'

const RecentOrdersTable = ({ danhSach }) => {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card__header">
        <h3>Đơn hàng gần đây</h3>
        <Link to="/admin/don-hang" className="dashboard-card__link">Xem tất cả</Link>
      </div>

      {danhSach.length === 0 ? (
        <p className="text-muted text-center py-4 mb-0">
          <BiReceipt size={28} className="d-block mx-auto mb-2 opacity-50" />
          Chưa có đơn hàng nào
        </p>
      ) : (
        <Table responsive hover className="admin-table mb-0">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Sản phẩm</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Ngày đặt</th>
            </tr>
          </thead>
          <tbody>
            {danhSach.map((dh) => {
              const cfg = TRANG_THAI_CONFIG[dh.trang_thai_DH] || { label: dh.trang_thai_DH, bg: 'secondary' }
              return (
                <tr key={dh._id}>
                  <td className="fw-semibold">{maDonRutGon(dh._id)}</td>
                  <td>{dh.dia_chi_giao_hang?.ho_ten || dh.ma_ND?.ho_ten || '—'}</td>
                  <td style={{ maxWidth: 200 }}>{tomTatSanPham(dh.chi_tiet)}</td>
                  <td className="fw-semibold">{formatTien(dh.tong_thanh_toan)}</td>
                  <td><Badge bg={cfg.bg} className="admin-badge">{cfg.label}</Badge></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatNgay(dh.ngay_tao)}</td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      )}
    </div>
  )
}

export default RecentOrdersTable
