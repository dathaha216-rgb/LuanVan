// ─── Helpers ──────────────────────────────────────────────────────────────────
export const giaField = (sp) => sp.gia_ban ?? sp.gia ?? 0

export const anhDau = (sp) => {
  if (!sp.hinh_anh?.length) return null
  const a = sp.hinh_anh[0]
  return typeof a === 'string' ? a : a?.url
}

export const badgeTrangThai = (sp) => {
  if (!sp.trang_thai)        return { label: 'Tạm ngưng', bg: 'secondary' }
  if (sp.so_luong_ton === 0) return { label: 'Hết hàng',  bg: 'danger'    }
  if (sp.so_luong_ton <= 10) return { label: 'Sắp hết',   bg: 'warning'   }
  return                            { label: 'Đang bán',  bg: 'success'   }
}
