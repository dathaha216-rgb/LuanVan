import mongoose from 'mongoose'

const khuyenMaiSchema = new mongoose.Schema(
  {
    ten_KM:            { type: String, required: true, trim: true },
    mo_ta:             { type: String, default: '' },
    ma_giam_gia:       { type: String, required: true, unique: true, uppercase: true, trim: true },
    loai_giam:         { type: String, enum: ['phan_tram', 'tien_mat', 'freeship'], required: true },
    gia_tri_giam:      { type: Number, required: true, min: [0, 'Giá trị giảm không hợp lệ'] },
    don_hang_toi_thieu:{ type: Number, default: 0, min: 0 },
    giam_toi_da:       { type: Number, default: 0, min: 0 },
    gioi_han_luot_dung:{ type: Number, default: 100, min: [1, 'Giới hạn lượt dùng phải lớn hơn 0'] },
    da_su_dung:        { type: Number, default: 0 },
    ngay_bat_dau:      { type: Date, required: true },
    ngay_ket_thuc:     { type: Date, required: true },
    trang_thai:        { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)


function kiemTraNghiepVu({ loai_giam, gia_tri_giam, ngay_bat_dau, ngay_ket_thuc }) {
  if (loai_giam === 'phan_tram' && gia_tri_giam > 100) {
    return 'Giảm theo % không được vượt quá 100'
  }
  if (ngay_bat_dau && ngay_ket_thuc && new Date(ngay_ket_thuc) <= new Date(ngay_bat_dau)) {
    return 'Ngày kết thúc phải sau ngày bắt đầu'
  }
  return null
}


khuyenMaiSchema.pre('validate', function (next) {
  const loi = kiemTraNghiepVu(this)
  if (loi) return next(new Error(loi))
  next()
})


khuyenMaiSchema.pre('findOneAndUpdate', async function (next) {
  const update = this.getUpdate() || {}
  const hienTai = await this.model.findOne(this.getQuery())
  const loi = kiemTraNghiepVu({
    loai_giam:    update.loai_giam    ?? hienTai?.loai_giam,
    gia_tri_giam: update.gia_tri_giam ?? hienTai?.gia_tri_giam,
    ngay_bat_dau: update.ngay_bat_dau ?? hienTai?.ngay_bat_dau,
    ngay_ket_thuc: update.ngay_ket_thuc ?? hienTai?.ngay_ket_thuc,
  })
  if (loi) return next(new Error(loi))
  next()
})

export default mongoose.model('KhuyenMai', khuyenMaiSchema)