import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import AdminHeader from '../../components/layout/AdminHeader'
import ConfirmModal from '../../components/admin/ConfirmModal'
import { aiService } from '../../services/aiService'

import { SO_DONG } from '../../components/admin/AIManager/constants'
import AIStatCards from '../../components/admin/AIManager/AIStatCards'
import AIToolbar from '../../components/admin/AIManager/AIToolbar'
import AITable from '../../components/admin/AIManager/AITable'
import AIDetailModal from '../../components/admin/AIManager/AIDetailModal'

const AIManager = () => {
  const [danhSach, setDanhSach] = useState([])
  const [dangTai,  setDangTai]  = useState(true)

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')
  const [trang,       setTrang]       = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,       setTotal]       = useState(0)

  const [thongKe, setThongKe] = useState({ tong: 0, coGoiY: 0, nguoiDung: 0, homNay: 0 })

  const [showChiTiet,  setShowChiTiet]  = useState(false)
  const [nguoiDungXemChiTiet, setNguoiDungXemChiTiet] = useState(null)
  const [showXoa,      setShowXoa]      = useState(false)
  const [phienChoXoa,  setPhienChoXoa]  = useState(null)
  const [dangXoa,      setDangXoa]      = useState(false)

  const debounceRef = useRef()

  const taiDuLieu = useCallback(async (trangMoi = 1, tuKhoaMoi = tuKhoa, tabMoi = tabDangChon) => {
    setDangTai(true)
    try {
      const res = await aiService.layTatCa({
        trang: trangMoi,
        gioi_han: SO_DONG,
        tim_kiem: tuKhoaMoi || undefined,
        co_goi_y: tabMoi !== 'tat_ca' ? tabMoi : undefined,
      })
      setDanhSach(res.data?.data || [])
      setTotal(res.data?.total || 0)
      setTongSoTrang(res.data?.tong_trang || 1)
      setThongKe(res.data?.thong_ke || { tong: 0, coGoiY: 0, nguoiDung: 0, homNay: 0 })
      setTrang(trangMoi)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được lịch sử tư vấn AI')
    } finally {
      setDangTai(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { taiDuLieu(1) }, [taiDuLieu])

  // Đổi tab lọc -> tải lại từ trang 1
  useEffect(() => { taiDuLieu(1, tuKhoa, tabDangChon) }, [tabDangChon]) // eslint-disable-line react-hooks/exhaustive-deps

  // Debounce tìm kiếm
  const timKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => taiDuLieu(1, val, tabDangChon), 400)
  }

  const moChiTiet = (nguoiDung) => { setNguoiDungXemChiTiet(nguoiDung); setShowChiTiet(true) }

  const moXacNhanXoaPhien = (phien) => { setPhienChoXoa(phien); setShowXoa(true) }

  const xacNhanXoa = async () => {
    if (!phienChoXoa) return
    setDangXoa(true)
    try {
      await aiService.xoaPhienAdmin(phienChoXoa.ma_phien)
      toast.success('Đã xóa cuộc trò chuyện')
      setShowXoa(false)
      setShowChiTiet(false) // đóng modal chi tiết vì danh sách cuộc trò chuyện đã đổi
      taiDuLieu(trang, tuKhoa, tabDangChon)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Xóa thất bại')
    } finally {
      setDangXoa(false)
    }
  }

  return (
    <div className="admin-page">
      <AdminHeader searchValue={tuKhoa} onSearchChange={timKiem} searchPlaceholder="Tìm câu hỏi, tiêu đề..." />

      <div className="admin-page__body">
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Báo cáo AI</h1>
            <p className="admin-page__subtitle">Theo dõi các cuộc tư vấn sức khỏe AI của khách hàng trên toàn hệ thống.</p>
          </div>
        </div>

        <AIStatCards thongKe={thongKe} />

        <div className="admin-panel">
          <AIToolbar tabDangChon={tabDangChon} setTabDangChon={setTabDangChon} soLuong={total} />

          <AITable
            dangTai={dangTai}
            danhSachHienThi={danhSach}
            onXemChiTiet={moChiTiet}
            trang={trang}
            setTrang={(p) => taiDuLieu(p, tuKhoa, tabDangChon)}
            tongSoTrang={tongSoTrang}
          />
        </div>
      </div>

      <AIDetailModal
        show={showChiTiet}
        onHide={() => { setShowChiTiet(false); setNguoiDungXemChiTiet(null) }}
        nguoiDung={nguoiDungXemChiTiet}
        onXoaPhien={moXacNhanXoaPhien}
      />

      <ConfirmModal
        show={showXoa} onHide={() => setShowXoa(false)}
        onConfirm={xacNhanXoa} loading={dangXoa}
        title="Xóa cuộc trò chuyện"
        message="Toàn bộ cuộc trò chuyện này (mọi lượt hỏi-đáp) sẽ bị xóa vĩnh viễn. Bạn có chắc chắn?"
        confirmLabel="Xóa"
      />
    </div>
  )
}

export default AIManager