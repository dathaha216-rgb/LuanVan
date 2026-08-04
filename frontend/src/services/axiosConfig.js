import axios from 'axios'

// KHÔNG ép cứng 'Content-Type': 'application/json' ở đây.
// Axios tự động set đúng Content-Type cho từng request:
//  - Body là object thường  -> tự set 'application/json'
//  - Body là FormData (upload file, vd cập nhật ảnh đại diện) -> để TRÌNH
//    DUYỆT tự tính 'multipart/form-data; boundary=...'
// Ép cứng JSON ở cấp instance khiến MỌI request (kể cả upload file) đều bị
// gắn sai Content-Type -> multer ở backend không tách được phần file trong
// body -> req.file luôn undefined -> ảnh không bao giờ được lưu, dù các field
// text khác (họ tên, SĐT...) vẫn lưu bình thường vì multer vẫn đọc được chúng.
const api = axios.create({
  baseURL: '/api',
})

// Tự động gắn token vào mỗi request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Xử lý lỗi 401 - hết phiên đăng nhập
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    // Không tự redirect nếu 401 đến từ chính request đăng nhập/đăng ký/quên mật khẩu -
    // đây là lỗi "sai email hoặc mật khẩu", không phải "hết phiên đăng nhập".
    // Để cho component gọi request (LoginPage...) tự bắt lỗi và hiện toast.
    const laRequestDangNhap = url.includes('/auth/dang-nhap') || url.includes('/auth/dang-ky')
      || url.includes('/auth/quen-mat-khau') || url.includes('/auth/dat-lai-mat-khau')

    if (error.response?.status === 401 && !laRequestDangNhap) {
      localStorage.removeItem('token')
      window.location.href = '/dang-nhap'
    }
    return Promise.reject(error)
  }
)

export default api