// ─── Hằng số ─────────────────────────────────────────────────────────────────
export const SO_DONG = 10

export const TAB_LOC = [
  { key: 'tat_ca',    label: 'Tất cả' },
  { key: 'dang_ban',  label: 'Đang bán' },
  { key: 'sap_het',   label: 'Sắp hết hàng' },
  { key: 'het_hang',  label: 'Hết hàng' },
  { key: 'tam_ngung', label: 'Tạm ngưng' },
  { key: 'noi_bat',   label: 'Nổi bật' },
]

export const DON_VI_LIST = ['kg', 'g', 'hộp', 'túi', 'chai', 'hũ', 'trái', 'cái', 'chùm']

export const FORM_INIT = {
  ten_SP: '', ma_DM: '',
  gia_goc: '', phan_tram_giam: '', gia_ban: '',
  so_luong_ton: 0, don_vi: 'kg', quy_cach: '', mo_ta: '', trang_thai: true, noi_bat: false,
  loi_ich: [],
}

// Cấu hình bảng dinh dưỡng — nhãn tiếng Việt + đơn vị
export const DINH_DUONG_CONFIG = [
  { key: 'calo',      nhan: 'Năng lượng'  },
  { key: 'carbs',     nhan: 'Carbohydrate' },
  { key: 'protein',   nhan: 'Protein'     },
  { key: 'chat_xo',   nhan: 'Chất xơ'    },
  { key: 'vitamin_c', nhan: 'Vitamin C'   },
  { key: 'vitamin_a', nhan: 'Vitamin A'   },
  { key: 'kali',      nhan: 'Kali'        },
]
