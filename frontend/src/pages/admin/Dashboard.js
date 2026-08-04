import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import AdminHeader from '../../components/layout/AdminHeader'
import API from '../../services/api'
import { thongKeService } from '../../services/thongKeService'
import { orderService } from '../../services/orderService'
import useAuthStore from '../../store/authStore'

import DashboardStatCards from '../../components/admin/Dashboard/DashboardStatCards'
import RevenueChart from '../../components/admin/Dashboard/RevenueChart'
import OrderStatusCard from '../../components/admin/Dashboard/OrderStatusCard'
import RecentOrdersTable from '../../components/admin/Dashboard/RecentOrdersTable'
import NewCustomersList from '../../components/admin/Dashboard/NewCustomersList'
import LowStockBanner from '../../components/admin/Dashboard/LowStockBanner'

const Dashboard = () => {
  const userInfo = useAuthStore((s) => s.userInfo)
  const [dangTai, setDangTai] = useState(true)

  const [tongQuan,        setTongQuan]        = useState(null)
  const [doanhThuTheoNgay,  setDoanhThuTheoNgay]  = useState([])
  const [doanhThuTheoThang, setDoanhThuTheoThang] = useState([])
  const [donHangTheoTT,   setDonHangTheoTT]    = useState([])
  const [donHangGanDay,   setDonHangGanDay]    = useState([])
  const [khachHangMoi,    setKhachHangMoi]     = useState([])

  useEffect(() => {
    const taiDuLieu = async () => {
      setDangTai(true)
      try {
        const [
          resTongQuan, resDoanhThuNgay, resDoanhThuThang, resTrangThai, resDonHang, resKhachHang,
        ] = await Promise.all([
          thongKeService.tongQuan(),
          thongKeService.doanhThu('ngay'),
          thongKeService.doanhThu('thang'),
          thongKeService.donHangTheoTrangThai(),
          orderService.layTatCa({ trang: 1, gioi_han: 5 }),
          API.get('/nguoi-dung', { params: { gioi_han: 5, vai_tro: 'khach_hang' } }),
        ])

        setTongQuan(resTongQuan.data?.data)
        setDoanhThuTheoNgay(resDoanhThuNgay.data?.data || [])
        setDoanhThuTheoThang(resDoanhThuThang.data?.data || [])
        setDonHangTheoTT(resTrangThai.data?.data || [])
        setDonHangGanDay(resDonHang.data?.data || [])
        setKhachHangMoi(resKhachHang.data?.data || [])
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Không tải được dữ liệu thống kê')
      } finally {
        setDangTai(false)
      }
    }
    taiDuLieu()
  }, [])

  return (
    <div className="admin-page">
      <AdminHeader searchPlaceholder="Tìm kiếm dữ liệu..." />

      <div className="admin-page__body">
        <div className="dashboard-welcome">
          <h1>Xin chào, {userInfo?.ho_ten || 'Admin'}!</h1>
          <p>
            Hệ thống FruitShop đang hoạt động ổn định.
            {tongQuan?.don_hang.hom_nay > 0
              ? ` Hôm nay có ${tongQuan.don_hang.hom_nay} đơn hàng mới cần xử lý.`
              : ' Chưa có đơn hàng mới nào hôm nay.'}
          </p>
        </div>

        {dangTai && <p className="text-muted">Đang tải dữ liệu thống kê...</p>}

        {!dangTai && tongQuan && (
          <>
            <DashboardStatCards tongQuan={tongQuan} />

            <div className="dashboard-grid">
              <div className="dashboard-grid__main">
                <RevenueChart duLieuNgay={doanhThuTheoNgay} duLieuThang={doanhThuTheoThang} />
                <RecentOrdersTable danhSach={donHangGanDay} />
              </div>
              <div className="dashboard-grid__side">
                <OrderStatusCard duLieu={donHangTheoTT} />
                <NewCustomersList danhSach={khachHangMoi} />
              </div>
            </div>

            <LowStockBanner soLuongSapHet={tongQuan.san_pham.sap_het} />
          </>
        )}
      </div>
    </div>
  )
}

export default Dashboard
