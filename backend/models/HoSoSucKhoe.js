import mongoose from 'mongoose'

const hoSoSucKhoeSchema = new mongoose.Schema(
  {
    ma_ND:        { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true, unique: true },
    tuoi:         { type: Number, min: 1, max: 120 },
    gioi_tinh:    { type: String, enum: ['nam', 'nu', 'khac'] },
    can_nang:     { type: Number, min: 1 },
    chieu_cao:    { type: Number, min: 50 },
    tinh_trang_suc_khoe: { type: String, default: '' },
    muc_tieu_dinh_duong: { type: String, default: '' },
    di_ung:       [String],
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('HoSoSucKhoe', hoSoSucKhoeSchema)
