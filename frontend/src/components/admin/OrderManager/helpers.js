export const formatTien = (v) => Number(v || 0).toLocaleString('vi-VN') + ' ₫'

export const formatNgay = (v) => {
  if (!v) return '—'
  const d = new Date(v)
  return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}


export const maDonRutGon = (id) => '#' + String(id || '').slice(-6).toUpperCase()


export const chuCaiDau = (hoTen = '') => {
  const tu = hoTen.trim().split(/\s+/)
  if (tu.length === 0 || !tu[0]) return '?'
  if (tu.length === 1) return tu[0][0].toUpperCase()
  return (tu[0][0] + tu[tu.length - 1][0]).toUpperCase()
}


export const tomTatSanPham = (chiTiet = []) => {
  if (chiTiet.length === 0) return '—'
  const tenDau = chiTiet.slice(0, 2).map((ct) => ct.ten_SP).join(', ')
  const conLai = chiTiet.length - 2
  return conLai > 0 ? `${tenDau} +${conLai} khác` : tenDau
}

export const tongSoLuong = (chiTiet = []) => chiTiet.reduce((s, ct) => s + (ct.so_luong || 0), 0)
