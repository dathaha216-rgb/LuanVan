import { BiReceipt, BiTimeFive, BiDollarCircle, BiTrendingDown } from 'react-icons/bi'

import { formatTien } from './helpers'

const OrderStatCards = ({ thongKe }) => {
  return (
    <div className="stat-cards">
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--green"><BiReceipt /></div>
        <div className="stat-card__value">{thongKe.tong.toLocaleString()}</div>
        <div className="stat-card__label">Tổng đơn hàng</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--orange"><BiTimeFive /></div>
        <div className="stat-card__value">{thongKe.dangChoXuLy}</div>
        <div className="stat-card__label">Đang chờ xử lý</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#e3f0ff', color: '#1565c0' }}><BiDollarCircle /></div>
        <div className="stat-card__value" style={{ fontSize: 18 }}>{formatTien(thongKe.doanhThuHomNay)}</div>
        <div className="stat-card__label">Doanh thu hôm nay</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#fdecea', color: '#dc3545' }}><BiTrendingDown /></div>
        <div className="stat-card__value">{thongKe.tyLeHuy}%</div>
        <div className="stat-card__label">Tỷ lệ hủy</div>
      </div>
    </div>
  )
}

export default OrderStatCards
