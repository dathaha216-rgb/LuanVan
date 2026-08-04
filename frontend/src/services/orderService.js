import API from './api'

export const orderService = {
  // User
  tao:      (data) => API.post('/don-hang', data),
  cuaToi:   ()     => API.get('/don-hang/cua-toi'),
  chiTiet:  (id)   => API.get(`/don-hang/${id}`),
  huy:      (id)   => API.put(`/don-hang/${id}/huy`),

  // Admin - server-side pagination: truyền { trang, gioi_han, trang_thai, tim_kiem, ngay_loc }
  layTatCa: (params) => API.get('/don-hang', { params }),
  capNhatTrangThai: (id, trangThai) => API.put(`/don-hang/${id}`, { trang_thai_DH: trangThai }),
  danhDauThanhToan: (id) => API.put(`/don-hang/${id}/thanh-toan`),
}