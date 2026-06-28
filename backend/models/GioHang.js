import mongoose from 'mongoose'

const chiTietGHSchema = new mongoose.Schema({
  ma_SP:      { type: mongoose.Schema.Types.ObjectId, ref: 'SanPham', required: true },
  so_luong:   { type: Number, required: true, min: 1, default: 1 },
  gia:        { type: Number, required: true },
  thanh_tien: { type: Number, required: true },
}, { _id: false })

const gioHangSchema = new mongoose.Schema(
  {
    ma_ND:          { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true, unique: true },
    san_pham:       [chiTietGHSchema],
    tong_tien_tam:  { type: Number, default: 0 },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('GioHang', gioHangSchema)
