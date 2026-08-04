import API from './api'

export const diaChiService = {
  layDanhSach: ()          => API.get('/nguoi-dung/dia-chi'),
  them:        (data)      => API.post('/nguoi-dung/dia-chi', data),
  capNhat:     (id, data)  => API.put(`/nguoi-dung/dia-chi/${id}`, data),
  xoa:         (id)        => API.delete(`/nguoi-dung/dia-chi/${id}`),
  datMacDinh:  (id)        => API.put(`/nguoi-dung/dia-chi/${id}/mac-dinh`),
}

export default diaChiService
