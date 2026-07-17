import mongoose from 'mongoose'

const nhaCungCapSchema = new mongoose.Schema(
  {
    ten_NCC:         { type: String, required: [true, 'Vui lòng nhập tên nhà cung cấp'], trim: true },
    nguoi_dai_dien:  { type: String, required: [true, 'Vui lòng nhập người đại diện'], trim: true },
    sdt:             { type: String, required: [true, 'Vui lòng nhập số điện thoại'] },
    email:           { type: String, default: '' },
    dia_chi:         { type: String, default: '' },
    trang_thai:      { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

export default mongoose.model('NhaCungCap', nhaCungCapSchema)
