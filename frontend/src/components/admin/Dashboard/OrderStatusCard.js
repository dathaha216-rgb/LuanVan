import { Badge } from 'react-bootstrap'

import { TRANG_THAI_CONFIG } from '../OrderManager/constants'

const OrderStatusCard = ({ duLieu }) => {
  const tong = duLieu.reduce((s, d) => s + d.so_luong, 0)

  return (
    <div className="dashboard-card">
      <div className="dashboard-card__header">
        <h3>Đơn hàng theo trạng thái</h3>
      </div>

      {tong === 0 ? (
        <p className="text-muted text-center py-4 mb-0">Chưa có đơn hàng nào</p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {duLieu.map((d) => {
            const cfg = TRANG_THAI_CONFIG[d._id] || { label: d._id, bg: 'secondary' }
            const phanTram = tong > 0 ? Math.round((d.so_luong / tong) * 100) : 0
            return (
              <div key={d._id}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <Badge bg={cfg.bg} className="admin-badge">{cfg.label}</Badge>
                  <span className="fw-semibold" style={{ fontSize: 13.5 }}>{d.so_luong} đơn ({phanTram}%)</span>
                </div>
                <div className="dashboard-progress">
                  <div
                    className={`dashboard-progress__bar dashboard-progress__bar--${cfg.bg}`}
                    style={{ width: `${phanTram}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default OrderStatusCard
