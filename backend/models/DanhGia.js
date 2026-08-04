import mongoose from 'mongoose'

const danhGiaSchema = new mongoose.Schema(
  {
    ma_ND:      { type: mongoose.Schema.Types.ObjectId, ref: 'NguoiDung', required: true },
    ma_SP:      { type: mongoose.Schema.Types.ObjectId, ref: 'SanPham', required: true },
    // Đơn hàng mà đánh giá này thuộc về - cho phép đánh giá RIÊNG cho từng
    // lần mua (giống Shopee: mua lại SP cũ vẫn đánh giá được đơn mới)
    ma_DH:      { type: mongoose.Schema.Types.ObjectId, ref: 'DonHang', required: true },
    diem:              { type: Number, required: true, min: 1, max: 5 }, // chất lượng sản phẩm
    diem_dich_vu:      { type: Number, min: 1, max: 5 }, // dịch vụ của người bán
    diem_giao_hang:    { type: Number, min: 1, max: 5 }, // tốc độ giao hàng
    binh_luan:  { type: String, default: '' },
    hinh_anh:   [{ url: String }],
    an_hien:    { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

// Mỗi sản phẩm trong 1 đơn hàng chỉ được đánh giá 1 lần
danhGiaSchema.index({ ma_ND: 1, ma_SP: 1, ma_DH: 1 }, { unique: true })

export default mongoose.model('DanhGia', danhGiaSchema)
