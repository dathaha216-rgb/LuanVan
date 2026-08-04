import API from './api'

export const productService = {

  layDanhSach: (params) => API.get('/san-pham', { params }),
  layChiTiet:  (slug)   => API.get(`/san-pham/${slug}`),
  noiBat:      ()       => API.get('/san-pham/noi-bat'),


  layTatCaAdmin: (params) => API.get('/san-pham/admin/tat-ca', { params }),

  them:    (data) => API.post('/san-pham', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  capNhat: (id, data) => API.put(`/san-pham/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  xoa:     (id) => API.delete(`/san-pham/${id}`),
}