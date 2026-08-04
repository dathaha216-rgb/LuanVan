import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import AdminHeader from '../../components/layout/AdminHeader'
import { orderService } from '../../services/orderService'

import { TRANG_THAI_CONFIG } from '../../components/admin/OrderManager/constants'
import { formatTien, maDonRutGon } from '../../components/admin/OrderManager/helpers'
import { inHoaDon } from '../../components/admin/OrderManager/inHoaDon'
import OrderStatCards from '../../components/admin/OrderManager/OrderStatCards'
import OrderToolbar from '../../components/admin/OrderManager/OrderToolbar'
import OrderTable from '../../components/admin/OrderManager/OrderTable'
import OrderDetailModal from '../../components/admin/OrderManager/OrderDetailModal'

const GIOI_HAN = 5

const OrderManager = () => {
  const [danhSach,    setDanhSach]    = useState([])
  const [dangTai,     setDangTai]     = useState(true)
  const [thongKe,     setThongKe]     = useState({ tong: 0, dangChoXuLy: 0, doanhThuHomNay: 0, tyLeHuy: 0 })
  const [trang,       setTrang]       = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,       setTotal]       = useState(0)

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')
  const [ngayLoc,     setNgayLoc]     = useState('')

  const [showChiTiet,  setShowChiTiet]  = useState(false)
  const [dhXemChiTiet, setDhXemChiTiet] = useState(null)
  const [dangCapNhat,  setDangCapNhat]  = useState(false)
  const [dangDanhDauThanhToan, setDangDanhDauThanhToan] = useState(false)

  const debounceRef = useRef()
  // Dùng ref để taiDuLieu luôn đọc được giá trị state mới nhất
  // mà không cần khai báo trong dependency array của useEffect.
  const tuKhoaRef      = useRef(tuKhoa)
  const tabDangChonRef = useRef(tabDangChon)
  const ngayLocRef     = useRef(ngayLoc)

  tuKhoaRef.current      = tuKhoa
  tabDangChonRef.current = tabDangChon
  ngayLocRef.current     = ngayLoc

  // ── Hàm tải dữ liệu (không dùng useCallback để tránh tạo lại liên tục) ──
  const taiDuLieu = async (trangMoi = 1, tuKhoaMoi) => {
    const tk = tuKhoaMoi !== undefined ? tuKhoaMoi : tuKhoaRef.current
    const tab = tabDangChonRef.current
    const ngay = ngayLocRef.current

    setDangTai(true)
    try {
      const res = await orderService.layTatCa({
        trang:      trangMoi,
        gioi_han:   GIOI_HAN,
        trang_thai: tab === 'tat_ca' ? undefined : tab,
        tim_kiem:   tk    || undefined,
        ngay_loc:   ngay  || undefined,
      })
      const { data, total: t, tong_trang, thong_ke } = res.data
      setDanhSach(data || [])
      setTotal(t || 0)
      setTongSoTrang(tong_trang || 1)
      setTrang(trangMoi)
      if (thong_ke) setThongKe(thong_ke)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được đơn hàng')
    } finally {
      setDangTai(false)
    }
  }

  // Load lần đầu — chỉ 1 useEffect duy nhất
  useEffect(() => {
    taiDuLieu(1)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Khi đổi tab hoặc ngày lọc — reset về trang 1
  useEffect(() => {
    taiDuLieu(1)
  }, [tabDangChon, ngayLoc]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleTimKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => taiDuLieu(1, val), 400)
  }

  const chuyenTrang = (so) => taiDuLieu(so)

  const capNhatTrangThai = async (id, trangThaiMoi) => {
    setDangCapNhat(true)
    try {
      const res = await orderService.capNhatTrangThai(id, trangThaiMoi)
      toast.success('Cập nhật trạng thái thành công')
      setDhXemChiTiet(res.data?.data)
      taiDuLieu(trang)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Cập nhật thất bại')
    } finally {
      setDangCapNhat(false)
    }
  }

  const danhDauDaThanhToan = async (id) => {
    setDangDanhDauThanhToan(true)
    try {
      const res = await orderService.danhDauThanhToan(id)
      toast.success('Đã đánh dấu đơn hàng là đã thanh toán')
      setDhXemChiTiet(res.data?.data)
      taiDuLieu(trang)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thao tác thất bại')
    } finally {
      setDangDanhDauThanhToan(false)
    }
  }

  const xuatBaoCao = () => {
    const header = ['Mã đơn hàng', 'Khách hàng', 'Tổng thanh toán', 'Ngày đặt', 'Trạng thái']
    const rows = danhSach.map(dh => [
      maDonRutGon(dh._id),
      dh.dia_chi_giao_hang?.ho_ten || dh.ma_ND?.ho_ten || '',
      formatTien(dh.tong_thanh_toan),
      new Date(dh.ngay_tao).toLocaleString('vi-VN'),
      TRANG_THAI_CONFIG[dh.trang_thai_DH]?.label || dh.trang_thai_DH,
    ])
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'don-hang.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-page">
      <AdminHeader searchValue={tuKhoa} onSearchChange={handleTimKiem} searchPlaceholder="Tìm mã đơn, khách hàng..." />

      <div className="admin-page__body">
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Quản lý đơn hàng</h1>
            <p className="admin-page__subtitle">Theo dõi và quản lý các đơn hàng của cửa hàng.</p>
          </div>
          <button className="btn-fruit-primary" onClick={xuatBaoCao}>Xuất báo cáo</button>
        </div>

        <OrderStatCards thongKe={thongKe} />

        <div className="admin-panel">
          <OrderToolbar
            tabDangChon={tabDangChon}
            setTabDangChon={setTabDangChon}
            ngayLoc={ngayLoc}
            setNgayLoc={setNgayLoc}
            soLuong={total}
            onXuatBaoCao={xuatBaoCao}
          />

          {/* OrderTable KHÔNG có phân trang bên trong — phân trang chỉ ở đây */}
          <OrderTable
            dangTai={dangTai}
            danhSachHienThi={danhSach}
            onXemChiTiet={(dh) => { setDhXemChiTiet(dh); setShowChiTiet(true) }}
            onInHoaDon={inHoaDon}
          />

          {/* Phân trang DUY NHẤT — render ở đây, không render trong OrderTable */}
          {tongSoTrang > 1 && (
            <div className="admin-panel__pagination">
              <nav>
                <ul className="pagination justify-content-end mb-0">
                  <li className={`page-item ${trang === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => chuyenTrang(trang - 1)}>Trước</button>
                  </li>
                  {Array.from({ length: tongSoTrang }, (_, i) => i + 1)
                    .filter(s => s === 1 || s === tongSoTrang || Math.abs(s - trang) <= 1)
                    .reduce((acc, s, i, arr) => {
                      if (i > 0 && s - arr[i - 1] > 1) {
                        acc.push(
                          <li key={`e${i}`} className="page-item disabled">
                            <span className="page-link">…</span>
                          </li>
                        )
                      }
                      acc.push(
                        <li key={s} className={`page-item ${s === trang ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => chuyenTrang(s)}>{s}</button>
                        </li>
                      )
                      return acc
                    }, [])}
                  <li className={`page-item ${trang === tongSoTrang ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => chuyenTrang(trang + 1)}>Sau</button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>

      <OrderDetailModal
        show={showChiTiet}
        onHide={() => { setShowChiTiet(false); setDhXemChiTiet(null) }}
        donHang={dhXemChiTiet}
        onCapNhatTrangThai={capNhatTrangThai}
        dangCapNhat={dangCapNhat}
        onInHoaDon={inHoaDon}
        onDanhDauDaThanhToan={danhDauDaThanhToan}
        dangDanhDauThanhToan={dangDanhDauThanhToan}
      />
    </div>
  )
}

export default OrderManager