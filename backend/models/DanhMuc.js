import mongoose from 'mongoose'

const danhMucSchema = new mongoose.Schema(
  {
    ten_DM:    { type: String, required: true, unique: true, trim: true },
    mo_ta:     { type: String, default: '' },
    hinh_anh:  { type: String, default: '' },
    thu_tu:    { type: Number, default: 0 },
    trang_thai: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('DanhMuc', danhMucSchema)
