import mongoose from 'mongoose'

const chiTietDHSchema = new mongoose.Schema({
  ma_SP:       { type: mongoose.Schema.Types.ObjectId, ref: 'SanPham', required: true },
  ten_SP:      { type: String, required: true },
  hinh_anh:    { type: String },
  don_vi:      { type: String },
  so_luong:    { type: Number, required: true, min: 1 },
  gia:         { type: Number, required: true },
  thanh_tien:  { type: Number, required: true },
}, { _id: false })

const donHangSchema = new mongoose.Schema(
  {
    ma_ND:      { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    ma_KM:      { type: mongoose.Schema.Types.ObjectId, ref: 'KhuyenMai', default: null },
    chi_tiet:   [chiTietDHSchema],
    dia_chi_giao_hang: {
      ho_ten: String, so_dien_thoai: String,
      dia_chi: String, phuong_xa: String,
      quan_huyen: String, tinh_thanh: String,
    },
    tong_tien_hang:    { type: Number, required: true },
    so_tien_duoc_giam: { type: Number, default: 0 },
    phi_giao_hang:     { type: Number, default: 0 },
    tong_thanh_toan:   { type: Number, required: true },
    trang_thai_DH: {
      type: String,
      enum: ['cho_xac_nhan', 'dang_chuan_bi', 'dang_giao', 'da_giao', 'giao_that_bai', 'da_huy'],
      default: 'cho_xac_nhan',
    },
    phuong_thuc_thanh_toan: {
      type: String, enum: ['tien_mat', 'vnpay', 'momo'], default: 'tien_mat',
    },
    trang_thai_thanh_toan: {
      type: String, enum: ['chua_thanh_toan', 'da_thanh_toan', 'hoan_tien'], default: 'chua_thanh_toan',
    },
    ghi_chu: { type: String, default: '' },
    ma_giao_dich: { type: String, default: '' },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('DonHang', donHangSchema)