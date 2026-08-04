export const SO_DONG = 10

export const TAB_LOC = [
  { key: 'tat_ca', label: 'Tất cả' },
  { key: 'true',   label: 'Đang hiển thị' },
  { key: 'false',  label: 'Đã ẩn' },
]

export const SAO_LOC = [
  { key: '',  label: 'Tất cả số sao' },
  { key: '5', label: '5 sao' },
  { key: '4', label: '4 sao' },
  { key: '3', label: '3 sao' },
  { key: '2', label: '2 sao' },
  { key: '1', label: '1 sao' },
]


export const formatNgay = (v) => {
  if (!v) return '—'
  return new Date(v).toLocaleDateString('vi-VN') + ' ' + new Date(v).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

export const rutGon = (text = '', soKyTu = 100) =>
  text.length > soKyTu ? text.slice(0, soKyTu).trim() + '…' : text

export const chuCaiDau = (hoTen = '') => {
  const tu = hoTen.trim().split(/\s+/)
  if (tu.length === 0 || !tu[0]) return '?'
  if (tu.length === 1) return tu[0][0].toUpperCase()
  return (tu[0][0] + tu[tu.length - 1][0]).toUpperCase()
}
