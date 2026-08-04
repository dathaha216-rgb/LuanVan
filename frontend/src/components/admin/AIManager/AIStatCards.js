import { BiBot, BiPackage, BiGroup, BiCalendarCheck } from 'react-icons/bi'

const AIStatCards = ({ thongKe }) => {
  return (
    <div className="stat-cards">
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--green"><BiBot /></div>
        <div className="stat-card__value">{thongKe.tong.toLocaleString()}</div>
        <div className="stat-card__label">Tổng cuộc trò chuyện</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--orange"><BiPackage /></div>
        <div className="stat-card__value">{thongKe.coGoiY.toLocaleString()}</div>
        <div className="stat-card__label">Có gợi ý sản phẩm</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#e3f0ff', color: '#1565c0' }}><BiGroup /></div>
        <div className="stat-card__value">{thongKe.nguoiDung.toLocaleString()}</div>
        <div className="stat-card__label">Người dùng đã hỏi AI</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}><BiCalendarCheck /></div>
        <div className="stat-card__value">{thongKe.homNay.toLocaleString()}</div>
        <div className="stat-card__label">Cuộc trò chuyện hôm nay</div>
      </div>
    </div>
  )
}

export default AIStatCards