import API from './api'

export const thanhToanService = {

  taoUrlVNPay: (ma_don_hang) => API.post('/thanh-toan/vnpay/tao-url', { ma_don_hang }),
}

export default thanhToanService