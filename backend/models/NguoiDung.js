import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const diaChiSchema = new mongoose.Schema({
  ho_ten:      { type: String, required: true },
  so_dien_thoai: { type: String, required: true },
  dia_chi:     { type: String, required: true },
  phuong_xa:   { type: String, required: true },
  quan_huyen:  { type: String},
  tinh_thanh:  { type: String, required: true },
  la_mac_dinh: { type: Boolean, default: false },
})

const nguoiDungSchema = new mongoose.Schema(
  {
    ho_ten:      { type: String, required: [true, 'Vui lòng nhập họ tên'], trim: true },
    email:       { type: String, required: [true, 'Vui lòng nhập email'], unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'] },
    mat_khau:    { type: String, required: [true, 'Vui lòng nhập mật khẩu'], minlength: [6, 'Mật khẩu tối thiểu 6 ký tự'], select: false },
    so_dien_thoai: { type: String, default: '' },
    ngay_sinh:   { type: Date, default: null },
    anh_dai_dien: { type: String, default: '' }, // rỗng -> frontend tự render avatar chữ cái đầu (xem ui-avatars.com fallback đang dùng ở ThongTinTab.js). URL Cloudinary demo cũ không tồn tại thật, luôn 404 -> hiện icon ảnh vỡ.
    vai_tro:     { type: String, enum: ['khach_hang', 'quan_ly', 'admin'], default: 'khach_hang' },
    trang_thai:  { type: Boolean, default: true },
    dia_chi:     [diaChiSchema],
    reset_password_token:   String,
    reset_password_expire:  Date,
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

// Hash mật khẩu trước khi lưu
nguoiDungSchema.pre('save', async function (next) {
  if (!this.isModified('mat_khau')) return next()
  this.mat_khau = await bcrypt.hash(this.mat_khau, 12)
  next()
})

// So sánh mật khẩu
nguoiDungSchema.methods.kiemTraMatKhau = async function (matKhauNhap) {
  return await bcrypt.compare(matKhauNhap, this.mat_khau)
}

// Tạo JWT token
nguoiDungSchema.methods.taoToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  })
}

export default mongoose.model('NguoiDung', nguoiDungSchema)
