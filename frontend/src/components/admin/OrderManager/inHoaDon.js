import { formatTien, formatNgay, maDonRutGon } from './helpers'
import { TRANG_THAI_CONFIG } from './constants'


export const inHoaDon = (donHang) => {
  if (!donHang) return

  const cuaSo = window.open('', '_blank', 'width=800,height=900')
  if (!cuaSo) return

  const hoTenKhach = donHang.dia_chi_giao_hang?.ho_ten || donHang.ma_ND?.ho_ten || ''
  const diaChi = [
    donHang.dia_chi_giao_hang?.dia_chi,
    donHang.dia_chi_giao_hang?.phuong_xa,
    donHang.dia_chi_giao_hang?.quan_huyen,
    donHang.dia_chi_giao_hang?.tinh_thanh,
  ].filter(Boolean).join(', ')

  const hangHoa = (donHang.chi_tiet || []).map((ct) => `
    <tr>
      <td>${ct.ten_SP}</td>
      <td style="text-align:right">${formatTien(ct.gia)}/${ct.don_vi}</td>
      <td style="text-align:right">${ct.so_luong}</td>
      <td style="text-align:right">${formatTien(ct.thanh_tien)}</td>
    </tr>
  `).join('')

  cuaSo.document.write(`
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8" />
      <title>Hóa đơn ${maDonRutGon(donHang._id)}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 32px; color: #212529; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        .muted { color: #868e96; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 8px 6px; border-bottom: 1px solid #eee; font-size: 13px; }
        th { text-align: left; color: #868e96; font-size: 12px; }
        .tong { max-width: 280px; margin-left: auto; margin-top: 16px; font-size: 14px; }
        .tong div { display: flex; justify-content: space-between; margin-bottom: 4px; }
        .tong .final { font-weight: 700; font-size: 16px; border-top: 1px solid #ddd; padding-top: 8px; margin-top: 8px; }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; background: #eaf7ee; color: #1e7e34; font-size: 12px; font-weight: 600; }
      </style>
    </head>
    <body>
      <h1>FruitShop — Hóa đơn bán hàng</h1>
      <div class="muted">Mã đơn: ${maDonRutGon(donHang._id)} · Ngày đặt: ${formatNgay(donHang.ngay_tao)}</div>
      <div class="badge">${TRANG_THAI_CONFIG[donHang.trang_thai_DH]?.label || donHang.trang_thai_DH}</div>

      <div style="margin-top:16px">
        <div><strong>Khách hàng:</strong> ${hoTenKhach}</div>
        <div><strong>Điện thoại:</strong> ${donHang.dia_chi_giao_hang?.so_dien_thoai || ''}</div>
        <div><strong>Địa chỉ giao hàng:</strong> ${diaChi}</div>
      </div>

      <table>
        <thead><tr><th>Sản phẩm</th><th style="text-align:right">Đơn giá</th><th style="text-align:right">SL</th><th style="text-align:right">Thành tiền</th></tr></thead>
        <tbody>${hangHoa}</tbody>
      </table>

      <div class="tong">
        <div><span>Tổng tiền hàng</span><span>${formatTien(donHang.tong_tien_hang)}</span></div>
        ${donHang.so_tien_duoc_giam > 0 ? `<div><span>Giảm giá</span><span>-${formatTien(donHang.so_tien_duoc_giam)}</span></div>` : ''}
        <div><span>Phí giao hàng</span><span>${donHang.phi_giao_hang > 0 ? formatTien(donHang.phi_giao_hang) : 'Miễn phí'}</span></div>
        <div class="final"><span>Tổng thanh toán</span><span>${formatTien(donHang.tong_thanh_toan)}</span></div>
      </div>
    </body>
    </html>
  `)
  cuaSo.document.close()
  cuaSo.focus()
  cuaSo.print()
}
