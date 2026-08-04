// ─── Hằng số ─────────────────────────────────────────────────────────────────
export const SO_DONG = 10

export const TAB_LOC = [
  { key: 'tat_ca', label: 'Tất cả' },
  { key: 'true',   label: 'Có gợi ý sản phẩm' },
  { key: 'false',  label: 'Không gợi ý' },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────
export const formatNgay = (v) => {
  if (!v) return '—'
  const d = new Date(v)
  return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

export const rutGon = (text = '', soKyTu = 80) =>
  text.length > soKyTu ? text.slice(0, soKyTu).trim() + '…' : text

export const chuCaiDau = (hoTen = '') => {
  const tu = hoTen.trim().split(/\s+/)
  if (tu.length === 0 || !tu[0]) return '?'
  if (tu.length === 1) return tu[0][0].toUpperCase()
  return (tu[0][0] + tu[tu.length - 1][0]).toUpperCase()
}
