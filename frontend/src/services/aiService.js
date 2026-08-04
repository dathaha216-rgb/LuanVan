import API from './api'

export const aiService = {
  // ── Người dùng ──
  tuVan:           (data)      => API.post('/ai/tu-van', data),
  layLichSu:       ()          => API.get('/ai/lich-su'),                        // danh sách cuộc trò chuyện (gộp theo phiên)
  layChiTietPhien: (ma_phien)  => API.get(`/ai/lich-su/phien/${ma_phien}`),       // toàn bộ lượt hỏi-đáp của 1 cuộc trò chuyện
  xoaPhien:        (ma_phien)  => API.delete(`/ai/lich-su/phien/${ma_phien}`),    // xóa cả 1 cuộc trò chuyện
  xoaTatCa:        ()          => API.delete('/ai/lich-su'),

  // ── Quản lý AI tư vấn (Admin) ──
  layTatCa:            (params)     => API.get('/ai/quan-tri/lich-su', { params }),
  layChiTietPhienAdmin: (ma_phien)  => API.get(`/ai/quan-tri/lich-su/phien/${ma_phien}`),
  xoaPhienAdmin:        (ma_phien)  => API.delete(`/ai/quan-tri/lich-su/phien/${ma_phien}`),
}

export default aiService