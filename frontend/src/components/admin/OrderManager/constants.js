export const SO_DONG = 10


export const TRANG_THAI_CONFIG = {
  cho_xac_nhan:  { label: 'Chờ xác nhận',    bg: 'secondary' },
  dang_chuan_bi: { label: 'Đang chuẩn bị',   bg: 'info'      },
  dang_giao:     { label: 'Đang giao',       bg: 'warning'   },
  da_giao:       { label: 'Đã giao',          bg: 'success'   },
  giao_that_bai: { label: 'Giao thất bại',   bg: 'dark'      },
  da_huy:        { label: 'Đã hủy',          bg: 'danger'    },
}

export const CAC_TRANG_THAI = ['cho_xac_nhan', 'dang_chuan_bi', 'dang_giao', 'da_giao', 'giao_that_bai', 'da_huy']

export const TAB_LOC = [
  { key: 'tat_ca',        label: 'Tất cả' },
  { key: 'cho_xac_nhan',  label: 'Chờ xác nhận' },
  { key: 'dang_chuan_bi', label: 'Đang chuẩn bị' },
  { key: 'dang_giao',     label: 'Đang giao' },
  { key: 'da_giao',       label: 'Đã giao' },
  { key: 'giao_that_bai', label: 'Giao thất bại' },
  { key: 'da_huy',        label: 'Đã hủy' },
]

export const TRANG_THAI_THANH_TOAN_CONFIG = {
  chua_thanh_toan: { label: 'Chưa thanh toán', bg: 'secondary' },
  da_thanh_toan:   { label: 'Đã thanh toán',   bg: 'success'   },
  hoan_tien:       { label: 'Đã hoàn tiền',    bg: 'danger'    },
}

export const PHUONG_THUC_THANH_TOAN_LABEL = {
  tien_mat: 'Tiền mặt khi nhận hàng',
  vnpay:    'VNPay',
  momo:     'Momo',
}