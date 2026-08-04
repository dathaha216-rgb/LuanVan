import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BiCheckCircle, BiXCircle, BiReceipt, BiImage } from 'react-icons/bi'

import { orderService } from '../../services/orderService'

// Backend (/api/thanh-toan/vnpay/return) đã xác thực chữ ký + cập nhật trạng
// thái thanh toán TRƯỚC khi redirect trình duyệt về đây - trang này chỉ đọc
// lại kết quả từ query string để hiển thị, không tự verify gì thêm (verify
// thật sự nằm ở backend, không thể tin dữ liệu phía client).
//
// Phần chi tiết sản phẩm bên dưới KHÔNG lấy được từ VNPay (trang thanh toán
// của họ không trả về danh sách sản phẩm) - mình tự gọi lại API chi tiết đơn
// hàng của chính mình để hiển thị đầy đủ, thay vì chỉ có mã đơn hàng trơ trọi.
const VNPayReturnPage = () => {
  const [searchParams] = useSearchParams()
  const trangThai = searchParams.get('status') // 'thanh_cong' | 'that_bai'
  const maDonHang = searchParams.get('ma_don_hang')
  const thanhCong = trangThai === 'thanh_cong'

  const [donHang, setDonHang] = useState(null)
  const [dangTai, setDangTai] = useState(true)

  useEffect(() => {
    if (!maDonHang) { setDangTai(false); return }
    orderService.chiTiet(maDonHang)
      .then((res) => setDonHang(res.data?.data || null))
      .catch(() => setDonHang(null)) // có thể do phiên đăng nhập đã hết - vẫn hiện trạng thái, chỉ ẩn phần chi tiết
      .finally(() => setDangTai(false))
  }, [maDonHang])

  return (
    <div className="container py-5">
      <div className="mx-auto" style={{ maxWidth: 480 }}>
        <div className="text-center">
          {thanhCong ? (
            <BiCheckCircle size={64} color="var(--color-primary)" />
          ) : (
            <BiXCircle size={64} color="var(--color-danger)" />
          )}

          <h3 className="mt-3 mb-2">
            {thanhCong ? 'Thanh toán thành công!' : 'Thanh toán không thành công'}
          </h3>

          <p className="text-muted mb-4">
            {thanhCong
              ? 'Cảm ơn bạn đã đặt hàng. Đơn hàng của bạn đã được ghi nhận thanh toán qua VNPay.'
              : 'Giao dịch bị hủy hoặc không thành công. Đơn hàng vẫn được lưu lại ở trạng thái chưa thanh toán, bạn có thể thử thanh toán lại trong trang Đơn hàng của tôi.'}
          </p>
        </div>

        {maDonHang && (
          <div className="checkout-card text-start mb-4">
            <div className="checkout-card__header">
              <h5><BiReceipt /> Chi tiết đơn hàng</h5>
            </div>

            <p className="text-muted small mb-3">
              Mã đơn hàng: <code>{maDonHang}</code>
            </p>

            {dangTai && <p className="text-muted small mb-0">Đang tải chi tiết đơn hàng...</p>}

            {!dangTai && !donHang && (
              <p className="text-muted small mb-0">
                Không tải được chi tiết đơn hàng (có thể phiên đăng nhập đã hết).
                Vui lòng xem lại trong trang "Đơn hàng của tôi".
              </p>
            )}

            {!dangTai && donHang && (
              <>
                <div className="checkout-mini-list mb-3">
                  {donHang.chi_tiet?.map((sp, idx) => (
                    <div key={sp.ma_SP || idx} className="checkout-mini-item">
                      <div className="checkout-mini-item__img">
                        {sp.hinh_anh ? <img src={sp.hinh_anh} alt={sp.ten_SP} /> : <BiImage size={18} color="#ccc" />}
                      </div>
                      <div className="checkout-mini-item__info">
                        <span className="checkout-mini-item__name">{sp.ten_SP}</span>
                        <span className="checkout-mini-item__qty">Số lượng: {sp.so_luong} {sp.don_vi}</span>
                      </div>
                      <span className="checkout-mini-item__price">
                        {Number(sp.thanh_tien).toLocaleString('vi-VN')}đ
                      </span>
                    </div>
                  ))}
                </div>

                <div className="cart-summary__divider" />

                <div className="cart-summary__row">
                  <span>Tạm tính</span>
                  <span>{Number(donHang.tong_tien_hang).toLocaleString('vi-VN')}₫</span>
                </div>
                {donHang.so_tien_duoc_giam > 0 && (
                  <div className="cart-summary__row" style={{ color: 'var(--color-danger)' }}>
                    <span>Giảm giá</span>
                    <span>-{Number(donHang.so_tien_duoc_giam).toLocaleString('vi-VN')}₫</span>
                  </div>
                )}
                <div className="cart-summary__row">
                  <span>Phí vận chuyển</span>
                  <span>{donHang.phi_giao_hang === 0 ? 'Miễn phí' : `${donHang.phi_giao_hang.toLocaleString('vi-VN')}₫`}</span>
                </div>
                <div className="cart-summary__row cart-summary__row--total">
                  <span>Tổng thanh toán</span>
                  <span>{Number(donHang.tong_thanh_toan).toLocaleString('vi-VN')}₫</span>
                </div>
              </>
            )}
          </div>
        )}

        <div className="d-flex gap-2 justify-content-center">
          <Link to="/don-hang" className="btn-fruit-primary">Xem đơn hàng của tôi</Link>
          <Link to="/san-pham" className="btn btn-light">Tiếp tục mua sắm</Link>
        </div>
      </div>
    </div>
  )
}

export default VNPayReturnPage