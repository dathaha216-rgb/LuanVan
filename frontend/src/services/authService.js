import api from './axiosConfig'

export const authService = {
  dangKy:  (data) => api.post('/auth/register', data),
  dangNhap: (data) => api.post('/auth/login', data),
  layProfile: ()   => api.get('/auth/profile'),
  capNhatProfile: (data) => api.put('/auth/profile', data),
  quenMatKhau: (email) => api.post('/auth/forgot-password', { email }),
  datLaiMatKhau: (token, data) => api.post(`/auth/reset-password/${token}`, data),
}
