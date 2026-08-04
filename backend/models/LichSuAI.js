import mongoose from 'mongoose'

const lichSuAISchema = new mongoose.Schema(
  {
    ma_ND:           { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    ma_phien:        { type: String, required: true, index: true }, // gộp nhiều lượt hỏi-đáp thành 1 cuộc trò chuyện
    tieu_de:         { type: String, default: 'Cuộc tư vấn mới' },
    cau_hoi:         { type: String, required: true },
    tra_loi:         { type: String, required: true },
    sp_goi_y:        [{ type: mongoose.Schema.Types.ObjectId, ref: 'SanPham' }],
  },
  { timestamps: { createdAt: 'thoi_gian', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('LichSuAI', lichSuAISchema)
