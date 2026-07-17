import api from './axiosConfig'

export const orderService = {
  tao:        (data) => api.post('/orders', data),
  cuaToi:     ()     => api.get('/orders/my-orders'),
  chiTiet:    (id)   => api.get(`/orders/${id}`),
  tatCa:      ()     => api.get('/orders'),
  capNhatTrangThai: (id, trangThai) => api.put(`/orders/${id}/status`, { trang_thai_DH: trangThai }),
}
