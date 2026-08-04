import api from './axiosConfig'

export const nhaCungCapService = {
  layTatCa:     (params)      => api.get('/nha-cung-cap', { params }),
  layChiTiet:   (id)          => api.get(`/nha-cung-cap/${id}`),
  them:         (data)        => api.post('/nha-cung-cap', data),
  capNhat:      (id, data)    => api.put(`/nha-cung-cap/${id}`, data),
  doiTrangThai: (id)          => api.put(`/nha-cung-cap/${id}/trang-thai`),
  xoa:          (id)          => api.delete(`/nha-cung-cap/${id}`),
}
