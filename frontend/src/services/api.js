import axios from 'axios'

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  withCredentials: true,
})


API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})


API.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || ''
    const laRequestDangNhap = url.includes('/auth/dang-nhap') || url.includes('/auth/dang-ky')
      || url.includes('/auth/quen-mat-khau') || url.includes('/auth/dat-lai-mat-khau')

    if (error.response?.status === 401 && !laRequestDangNhap) {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      window.location.href = '/dang-nhap'
    }
    return Promise.reject(error)
  }
)

// ── Auth ──
export const dangKyAPI     = (data) => API.post('/auth/dang-ky', data)
export const dangNhapAPI   = (data) => API.post('/auth/dang-nhap', data)
export const dangXuatAPI   = ()     => API.post('/auth/dang-xuat')
export const layThongTinAPI = ()    => API.get('/auth/thong-tin-ca-nhan')
export const capNhatThongTinAPI = (data) => API.put('/auth/thong-tin-ca-nhan', data)

// ── Sản phẩm ──
export const layDanhSachSPAPI = (params) => API.get('/san-pham', { params })
export const laySPTheoSlugAPI = (slug)   => API.get(`/san-pham/${slug}`)
export const laySPNoiBatAPI   = ()       => API.get('/san-pham/noi-bat')
export const themSPAPI        = (data)   => API.post('/san-pham', data)
export const capNhatSPAPI     = (id, data) => API.put(`/san-pham/${id}`, data)
export const xoaSPAPI         = (id)     => API.delete(`/san-pham/${id}`)

// ── Giỏ hàng ──
export const layGioHangAPI     = ()           => API.get('/gio-hang')
export const themGioHangAPI    = (data)       => API.post('/gio-hang', data)
export const capNhatGioHangAPI = (id, data)   => API.put(`/gio-hang/${id}`, data)
export const xoaKhoiGioHangAPI = (id)         => API.delete(`/gio-hang/${id}`)
export const xoaGioHangAPI     = ()           => API.delete('/gio-hang')

// ── Đơn hàng ──
export const taoDonHangAPI       = (data) => API.post('/don-hang', data)
export const layDonHangCuaToiAPI = ()     => API.get('/don-hang/cua-toi')
export const layChiTietDHAPI     = (id)   => API.get(`/don-hang/${id}`)
export const layTatCaDHAPI       = ()     => API.get('/don-hang')
export const capNhatTrangThaiDHAPI = (id, data) => API.put(`/don-hang/${id}`, data)

// ── AI Tư vấn ──
export const tuVanAIAPI      = (data) => API.post('/ai/tu-van', data)
export const layLichSuAIAPI  = ()     => API.get('/ai/lich-su')

// ── Nhà cung cấp (Admin) ──
export const layNCCAPI     = (params) => API.get('/nha-cung-cap', { params })
export const themNCCAPI    = (data)   => API.post('/nha-cung-cap', data)
export const capNhatNCCAPI = (id, d)  => API.put(`/nha-cung-cap/${id}`, d)
export const xoaNCCAPI     = (id)     => API.delete(`/nha-cung-cap/${id}`)

// ── Phiếu nhập kho (Admin) ──
export const layPhieuNhapAPI       = (params) => API.get('/phieu-nhap', { params })
export const layChiTietPhieuNhapAPI = (id)    => API.get(`/phieu-nhap/${id}`)
export const taoPhieuNhapAPI        = (data)  => API.post('/phieu-nhap', data)
export const layTonKhoAPI           = (params) => API.get('/phieu-nhap/ton-kho', { params })

// ── Thống kê (Admin) ──
export const thongKeTongQuanAPI    = ()       => API.get('/thong-ke/tong-quan')
export const thongKeDoanhThuAPI    = (params) => API.get('/thong-ke/doanh-thu', { params })
export const topSPBanChayAPI       = (params) => API.get('/thong-ke/san-pham-ban-chay', { params })
export const thongKeDHTrangThaiAPI = ()       => API.get('/thong-ke/don-hang-trang-thai')

export default API