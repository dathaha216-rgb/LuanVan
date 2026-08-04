import { BiPackage, BiCheckCircle, BiBlock } from 'react-icons/bi'

const ProductStatCards = ({ thongKe }) => {
  return (
    <div className="stat-cards">
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--green"><BiPackage /></div>
        <div className="stat-card__value">{thongKe.tong.toLocaleString()}</div>
        <div className="stat-card__label">Tổng sản phẩm</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--green"><BiCheckCircle /></div>
        <div className="stat-card__value">{thongKe.dangKD.toLocaleString()}</div>
        <div className="stat-card__label">Đang kinh doanh</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--orange"><BiBlock /></div>
        <div className="stat-card__value">{thongKe.sapHet}</div>
        <div className="stat-card__label">Sắp hết hàng</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#e3f0ff', color: '#1565c0' }}><BiPackage /></div>
        <div className="stat-card__value" style={{ fontSize: 18 }}>
          {thongKe.giaTriKho >= 1e9
            ? (thongKe.giaTriKho / 1e9).toFixed(1) + ' tỷ'
            : (thongKe.giaTriKho / 1e6).toFixed(0) + ' tr'}
        </div>
        <div className="stat-card__label">Giá trị kho (VNĐ)</div>
      </div>
    </div>
  )
}

export default ProductStatCards
