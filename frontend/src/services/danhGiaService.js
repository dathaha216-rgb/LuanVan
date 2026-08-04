import API from './api'

export const danhGiaService = {
  layTheoSanPham:  (maSP) => API.get(`/danh-gia/san-pham/${maSP}`),
  layTheoDonHang:  (maDH) => API.get(`/danh-gia/don-hang/${maDH}`),
  layTatCa: (params)   => API.get('/danh-gia', { params }),
  anHien:   (id)       => API.put(`/danh-gia/${id}/an-hien`),

  // data: { ma_SP, ma_DH, diem, diem_dich_vu, diem_giao_hang, binh_luan, anh: File[] }
  them: (data) => {
    const fd = new FormData()
    fd.append('ma_SP', data.ma_SP)
    fd.append('ma_DH', data.ma_DH)
    fd.append('diem', data.diem)
    fd.append('diem_dich_vu', data.diem_dich_vu ?? data.diem)
    fd.append('diem_giao_hang', data.diem_giao_hang ?? data.diem)
    fd.append('binh_luan', data.binh_luan || '')
    ;(data.anh || []).forEach((file) => fd.append('hinh_anh', file))
    return API.post('/danh-gia', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },

  // Khách tự xóa đánh giá của chính mình (trang sản phẩm)
  xoa: (id) => API.delete(`/danh-gia/${id}`),

  // Admin xóa BẤT KỲ đánh giá nào (trang quản trị) - route riêng, có kiểm
  // tra quyền quan_ly/admin ở backend, không giới hạn theo chủ sở hữu
  xoaAdmin: (id) => API.delete(`/danh-gia/quan-tri/${id}`),
}

export default danhGiaService

