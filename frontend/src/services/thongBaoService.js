import API from './api'

export const thongBaoService = {
  layDanhSach:   () => API.get('/thong-bao'),
  danhDauDaDoc:  (id) => API.put(`/thong-bao/${id}/doc`),
  docTatCa:      () => API.put('/thong-bao/doc-tat-ca'),
  xoa:           (id) => API.delete(`/thong-bao/${id}`),
}

export default thongBaoService
