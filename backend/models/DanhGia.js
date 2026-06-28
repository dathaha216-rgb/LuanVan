import mongoose from 'mongoose'

const danhGiaSchema = new mongoose.Schema(
  {
    ma_ND:      { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    ma_SP:      { type: mongoose.Schema.Types.ObjectId, ref: 'SanPham', required: true },
    diem:       { type: Number, required: true, min: 1, max: 5 },
    binh_luan:  { type: String, default: '' },
    an_hien:    { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('DanhGia', danhGiaSchema)
