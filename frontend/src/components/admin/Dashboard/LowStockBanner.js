import { Link } from 'react-router-dom'
import { BiErrorCircle } from 'react-icons/bi'

const LowStockBanner = ({ soLuongSapHet }) => {
  if (!soLuongSapHet) return null

  return (
    <div className="ai-suggest-card">
      <div className="ai-suggest-card__icon" style={{ background: '#fdecea', color: '#dc3545' }}>
        <BiErrorCircle />
      </div>
      <div className="ai-suggest-card__content">
        <div className="ai-suggest-card__title">Cảnh báo kho hàng</div>
        <p className="ai-suggest-card__text">
          Có <strong>{soLuongSapHet} sản phẩm</strong> sắp hết hoặc dưới mức tồn kho tối thiểu (≤ 10).
          Hãy tạo phiếu nhập sớm để tránh gián đoạn bán hàng.
        </p>
      </div>
      <Link to="/admin/kho" className="ai-suggest-card__btn">Xem kho hàng</Link>
    </div>
  )
}

export default LowStockBanner
