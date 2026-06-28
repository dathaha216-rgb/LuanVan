import mongoose from 'mongoose'

const khuyenMaiSchema = new mongoose.Schema(
  {
    ten_KM:            { type: String, required: true },
    mo_ta:             { type: String, default: '' },
    ma_giam_gia:       { type: String, required: true, unique: true, uppercase: true },
    loai_giam:         { type: String, enum: ['phan_tram', 'tien_mat'], required: true },
    gia_tri_giam:      { type: Number, required: true, min: 0 },
    don_hang_toi_thieu:{ type: Number, default: 0 },
    giam_toi_da:       { type: Number, default: 0 },
    gioi_han_luot_dung:{ type: Number, default: 100 },
    da_su_dung:        { type: Number, default: 0 },
    ngay_bat_dau:      { type: Date, required: true },
    ngay_ket_thuc:     { type: Date, required: true },
    trang_thai:        { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('KhuyenMai', khuyenMaiSchema)
