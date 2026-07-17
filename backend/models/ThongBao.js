import mongoose from 'mongoose'

const thongBaoSchema = new mongoose.Schema(
  {
    ma_ND:         { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    tieu_de:       { type: String, required: true },
    noi_dung:      { type: String, required: true },
    loai:          {
      type: String,
      enum: ['don_hang', 'khuyen_mai', 'he_thong', 'ai_tu_van'],
      default: 'he_thong',
    },
    lien_ket:      { type: String, default: '' }, // Ví dụ: /don-hang/abc123
    da_doc:        { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('ThongBao', thongBaoSchema)
