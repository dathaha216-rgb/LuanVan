import { BiDollarCircle, BiCart, BiPackage, BiGroup } from 'react-icons/bi'

import { formatTien } from '../OrderManager/helpers'

const DashboardStatCards = ({ tongQuan }) => {
  const { don_hang, khach_hang, san_pham, doanh_thu } = tongQuan

  return (
    <div className="stat-cards">
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--green"><BiDollarCircle /></div>
        <div className="stat-card__value">{formatTien(doanh_thu.thang_nay)}</div>
        <div className="stat-card__label">Doanh thu tháng này</div>
        <div className="stat-card__sub">Hôm nay: {formatTien(doanh_thu.hom_nay)}</div>
      </div>

      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--orange"><BiCart /></div>
        <div className="stat-card__value">{don_hang.hom_nay.toLocaleString()}</div>
        <div className="stat-card__label">Đơn hàng mới hôm nay</div>
        <div className="stat-card__sub">Tổng: {don_hang.tong.toLocaleString()} đơn</div>
      </div>

      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--red"><BiPackage /></div>
        <div className="stat-card__value">{san_pham.sap_het.toLocaleString()}</div>
        <div className="stat-card__label">Sản phẩm sắp hết hàng</div>
        <div className="stat-card__sub">Đang bán: {san_pham.tong.toLocaleString()} sản phẩm</div>
      </div>

      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#e3f0ff', color: '#1565c0' }}><BiGroup /></div>
        <div className="stat-card__value">{khach_hang.moi_hom_nay.toLocaleString()}</div>
        <div className="stat-card__label">Khách hàng mới hôm nay</div>
        <div className="stat-card__sub">Tổng: {khach_hang.tong.toLocaleString()} khách hàng</div>
      </div>
    </div>
  )
}

export default DashboardStatCards
