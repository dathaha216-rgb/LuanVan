import api from './axiosConfig'

export const productService = {
  layDanhSach:  (params) => api.get('/products', { params }),
  layChiTiet:   (id)     => api.get(`/products/${id}`),
  them:  (data) => api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  capNhat: (id, data) => api.put(`/products/${id}`, data),
  xoa:     (id)       => api.delete(`/products/${id}`),
}
