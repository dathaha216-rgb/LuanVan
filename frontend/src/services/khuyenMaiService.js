import API from './api'

export const khuyenMaiService = {
  layDangHoatDong: () => API.get('/khuyen-mai/dang-hoat-dong'), // public - trang Khuyến mãi
  apDung: (data) => API.post('/khuyen-mai/ap-dung', data),      // dùng khi áp mã lúc thanh toán
}

export default khuyenMaiService
