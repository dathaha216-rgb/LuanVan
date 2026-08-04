import { Link } from 'react-router-dom'
import { BiGroup } from 'react-icons/bi'

import { formatNgay, chuCaiDau } from '../OrderManager/helpers'

const NewCustomersList = ({ danhSach }) => {
  return (
    <div className="dashboard-card">
      <div className="dashboard-card__header">
        <h3>Khách hàng mới</h3>
        <Link to="/admin/nguoi-dung" className="dashboard-card__link">Xem tất cả</Link>
      </div>

      {danhSach.length === 0 ? (
        <p className="text-muted text-center py-4 mb-0">
          <BiGroup size={28} className="d-block mx-auto mb-2 opacity-50" />
          Chưa có khách hàng nào
        </p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {danhSach.map((nd) => (
            <div key={nd._id} className="d-flex align-items-center gap-2">
              {nd.anh_dai_dien ? (
                <img
                  src={nd.anh_dai_dien} alt=""
                  style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: '#e8f5e9', color: '#2e7d32',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 700, flexShrink: 0,
                }}>
                  {chuCaiDau(nd.ho_ten)}
                </div>
              )}
              <div className="flex-grow-1" style={{ minWidth: 0 }}>
                <div className="admin-table__name text-truncate">{nd.ho_ten}</div>
                <div className="admin-table__desc text-truncate">{nd.email}</div>
              </div>
              <div className="text-muted text-end" style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>
                {formatNgay(nd.ngay_tao)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default NewCustomersList