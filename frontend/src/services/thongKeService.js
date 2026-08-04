import API from './api'


export const thongKeService = {
  tongQuan:        ()        => API.get('/thong-ke/tong-quan'),
  doanhThu:        (theo)    => API.get('/thong-ke/doanh-thu', { params: { theo } }),
  sanPhamBanChay:  (gioiHan) => API.get('/thong-ke/san-pham-ban-chay', { params: { gioi_han: gioiHan } }),
  donHangTheoTrangThai: ()   => API.get('/thong-ke/don-hang-trang-thai'),
  nhapKho:         ()        => API.get('/thong-ke/nhap-kho'),
}

export default thongKeService
