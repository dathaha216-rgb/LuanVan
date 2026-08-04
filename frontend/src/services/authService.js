import api from './axiosConfig'

export const authService = {
  dangKy:         (data)  => api.post('/auth/dang-ky', data),
  dangNhap:       (data)  => api.post('/auth/dang-nhap', data),
  dangXuat:       ()      => api.post('/auth/dang-xuat'),
  layThongTinCaNhan: ()   => api.get('/auth/thong-tin-ca-nhan'),

  capNhatThongTin: (data) => api.put('/auth/thong-tin-ca-nhan', data),

  quenMatKhau:    (email) => api.post('/auth/quen-mat-khau', { email }),
  datLaiMatKhau:  (token, data) => api.put(`/auth/dat-lai-mat-khau/${token}`, data),
}
