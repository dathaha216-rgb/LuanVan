import API from './api'

export const yeuThichService = {
  layDanhSach: () => API.get('/yeu-thich'),
  toggle: (maSP) => API.post(`/yeu-thich/${maSP}`),
  kiemTra: (maSP) => API.get(`/yeu-thich/kiem-tra/${maSP}`),
}

export default yeuThichService