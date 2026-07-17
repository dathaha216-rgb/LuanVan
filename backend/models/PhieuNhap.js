import mongoose from 'mongoose'

const chiTietPNSchema = new mongoose.Schema({
  ma_SP:         { type: mongoose.Schema.Types.ObjectId, ref: 'SanPham', required: true },
  ten_SP:        { type: String, required: true },
  so_luong_nhap: { type: Number, required: true, min: [1, 'Số lượng phải lớn hơn 0'] },
  gia_nhap:      { type: Number, required: true, min: [0, 'Giá nhập không hợp lệ'] },
  thanh_tien:    { type: Number, required: true },
}, { _id: false })

const phieuNhapSchema = new mongoose.Schema(
  {
    ma_NCC:         { type: mongoose.Schema.Types.ObjectId, ref: 'NhaCungCap', required: true },
    ma_ND:          { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    chi_tiet:       [chiTietPNSchema],
    tong_tien_nhap: { type: Number, required: true },
    ghi_chu:        { type: String, default: '' },
    ngay_nhap:      { type: Date, required: true, default: Date.now },
  },
  { timestamps: { createdAt: 'ngay_tao_phieu', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('PhieuNhap', phieuNhapSchema)
