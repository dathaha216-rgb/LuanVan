import { BiCommentDetail, BiShow, BiHide, BiStar, BiSupport, BiSolidTruck } from 'react-icons/bi'

const DanhGiaStatCards = ({ thongKe }) => {
  return (
    <div className="stat-cards">
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--green"><BiCommentDetail /></div>
        <div className="stat-card__value">{thongKe.tong.toLocaleString()}</div>
        <div className="stat-card__label">Tổng đánh giá</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#e3f0ff', color: '#1565c0' }}><BiShow /></div>
        <div className="stat-card__value">{thongKe.hienThi.toLocaleString()}</div>
        <div className="stat-card__label">Đang hiển thị</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#fdecea', color: '#dc3545' }}><BiHide /></div>
        <div className="stat-card__value">{thongKe.daAn.toLocaleString()}</div>
        <div className="stat-card__label">Đã ẩn</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon stat-card__icon--orange"><BiStar /></div>
        <div className="stat-card__value">{thongKe.diemTB || 0} / 5</div>
        <div className="stat-card__label">Chất lượng sản phẩm</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#ede7f6', color: '#5e35b1' }}><BiSupport /></div>
        <div className="stat-card__value">{thongKe.diemDichVuTB || 0} / 5</div>
        <div className="stat-card__label">Dịch vụ người bán</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon" style={{ background: '#e0f2f1', color: '#00897b' }}><BiSolidTruck /></div>
        <div className="stat-card__value">{thongKe.diemGiaoHangTB || 0} / 5</div>
        <div className="stat-card__label">Tốc độ giao hàng</div>
      </div>
    </div>
  )
}

export default DanhGiaStatCards
