import mongoose from 'mongoose'

const yeuThichSchema = new mongoose.Schema(
  {
    ma_ND: { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    ma_SP: { type: mongoose.Schema.Types.ObjectId, ref: 'SanPham', required: true },
  },
  { timestamps: { createdAt: 'ngay_them', updatedAt: false } }
)


yeuThichSchema.index({ ma_ND: 1, ma_SP: 1 }, { unique: true })

export default mongoose.model('YeuThich', yeuThichSchema)
