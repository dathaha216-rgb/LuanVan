import mongoose from 'mongoose'
import slugify from 'slugify'

const dinhDuongSchema = new mongoose.Schema({
  calo:       { type: String, default: '0 kcal' },
  carbs:      { type: String, default: '0 g' },
  protein:    { type: String, default: '0 g' },
  chat_xo:    { type: String, default: '0 g' },
  vitamin_c:  { type: String, default: '0 mg' },
  vitamin_a:  { type: String, default: '0 ug' },
  kali:       { type: String, default: '0 mg' },
  mo_ta_dd:   { type: String, default: '' },
  loi_ich:            [String],
  doi_tuong_phu_hop:  [String],
  doi_tuong_han_che:  [String],
}, { _id: false })

const sanPhamSchema = new mongoose.Schema(
  {
    ten_SP:      { type: String, required: [true, 'Vui lòng nhập tên sản phẩm'], trim: true },
    slug:        { type: String, unique: true },
    ma_DM:       { type: mongoose.Schema.Types.ObjectId, ref: 'DanhMuc' },
    ma_NCC:      { type: mongoose.Schema.Types.ObjectId, ref: 'NhaCungCap' },
    mo_ta:       { type: String, default: '' },
    mo_ta_ngan:  { type: String, default: '' },
    gia:         { type: Number, required: [true, 'Vui lòng nhập giá'], min: [0, 'Giá không hợp lệ'] },
    gia_goc:     { type: Number, default: 0 },
    gia_von:     { type: Number, default: 0, min: 0 },
    phan_tram_giam: { type: Number, default: 0, min: 0, max: 100 },
    don_vi:      {
      type: String,
      default: 'kg',
      enum: ['kg', 'g', 'hộp', 'túi', 'chai', 'hũ', 'trái', 'cái', 'chùm', 'hop', 'tui', 'trai', 'chum'],
    },
    quy_cach:    { type: String, default: '' },
    hinh_anh:    [{ url: String, public_id: String }],
    so_luong_ton: { type: Number, default: 0, min: 0 },
    da_ban:      { type: Number, default: 0 },
    diem_TB:     { type: Number, default: 0, min: 0, max: 5 },
    so_danh_gia: { type: Number, default: 0 },
    dinh_duong:  dinhDuongSchema,
    xuat_xu:     { type: String, default: 'Việt Nam' },
    tags:        [String],
    noi_bat:     { type: Boolean, default: false },
    trang_thai:  { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'ngay_tao', updatedAt: 'ngay_cap_nhat' } }
)

sanPhamSchema.pre('save', function (next) {
  if (this.isModified('ten_SP')) {
    this.slug = slugify(this.ten_SP, { lower: true, locale: 'vi', strict: true })
  }
  next()
})

export default mongoose.model('SanPham', sanPhamSchema)