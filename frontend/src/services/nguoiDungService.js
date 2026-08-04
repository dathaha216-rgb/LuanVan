import API from './api'

export const nguoiDungService = {
  // Tài khoản cá nhân
  doiMatKhau:     (data)      => API.put('/nguoi-dung/doi-mat-khau', data),

  // Địa chỉ giao hàng
  layDiaChi:      ()          => API.get('/nguoi-dung/dia-chi'),
  themDiaChi:     (data)      => API.post('/nguoi-dung/dia-chi', data),
  capNhatDiaChi:  (id, data)  => API.put(`/nguoi-dung/dia-chi/${id}`, data),
  xoaDiaChi:      (id)        => API.delete(`/nguoi-dung/dia-chi/${id}`),
  datMacDinh:     (id)        => API.put(`/nguoi-dung/dia-chi/${id}/mac-dinh`),
}

export default nguoiDungService
