import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import AdminHeader from '../../components/layout/AdminHeader'
import ConfirmModal from '../../components/admin/ConfirmModal'
import { danhGiaService } from '../../services/danhGiaService'

import { SO_DONG } from '../../components/admin/DanhGiaManager/constants'
import DanhGiaStatCards from '../../components/admin/DanhGiaManager/DanhGiaStatCards'
import DanhGiaToolbar from '../../components/admin/DanhGiaManager/DanhGiaToolbar'
import DanhGiaTable from '../../components/admin/DanhGiaManager/DanhGiaTable'
import DanhGiaDetailModal from '../../components/admin/DanhGiaManager/DanhGiaDetailModal'

const DanhGiaManager = () => {
  const [danhSach, setDanhSach] = useState([])
  const [dangTai,  setDangTai]  = useState(true)

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')
  const [saoLoc,      setSaoLoc]      = useState('')
  const [trang,       setTrang]       = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,       setTotal]       = useState(0)

  const [thongKe, setThongKe] = useState({ tong: 0, hienThi: 0, daAn: 0, diemTB: 0 })

  const [showXoa,  setShowXoa]  = useState(false)
  const [dgChoXoa, setDgChoXoa] = useState(null)
  const [dangXoa,  setDangXoa]  = useState(false)

  // Modal xem chi tiết 1 đánh giá — dùng lại dữ liệu đã có trong danhSach, không gọi thêm API
  const [showChiTiet,  setShowChiTiet]  = useState(false)
  const [dgXemChiTiet, setDgXemChiTiet] = useState(null)

  const debounceRef = useRef()

  const taiDuLieu = useCallback(async (trangMoi = 1, tuKhoaMoi = tuKhoa, tabMoi = tabDangChon, saoMoi = saoLoc) => {
    setDangTai(true)
    try {
      const res = await danhGiaService.layTatCa({
        trang: trangMoi,
        gioi_han: SO_DONG,
        tim_kiem: tuKhoaMoi || undefined,
        an_hien: tabMoi !== 'tat_ca' ? tabMoi : undefined,
        diem: saoMoi || undefined,
      })
      setDanhSach(res.data?.data || [])
      setTotal(res.data?.total || 0)
      setTongSoTrang(res.data?.tong_trang || 1)
      setThongKe(res.data?.thong_ke || { tong: 0, hienThi: 0, daAn: 0, diemTB: 0 })
      setTrang(trangMoi)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được danh sách đánh giá')
    } finally {
      setDangTai(false)
    }
  }, [tuKhoa, tabDangChon, saoLoc])

  useEffect(() => { taiDuLieu(1) }, [])

  // Đổi tab/lọc sao -> tải lại từ trang 1
  useEffect(() => { taiDuLieu(1, tuKhoa, tabDangChon, saoLoc) }, [tabDangChon, saoLoc])

  // Debounce tìm kiếm theo nội dung bình luận
  const timKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => taiDuLieu(1, val, tabDangChon, saoLoc), 400)
  }

  const toggleAnHien = async (dg) => {
    try {
      const res = await danhGiaService.anHien(dg._id)
      toast.success(res.data?.message || 'Cập nhật thành công')
      setShowChiTiet(false) // đóng modal chi tiết (nếu đang mở từ đó) vì trạng thái đã đổi
      taiDuLieu(trang, tuKhoa, tabDangChon, saoLoc)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Cập nhật thất bại')
    }
  }

  const moXacNhanXoa = (dg) => {
    setShowChiTiet(false) // đóng modal chi tiết trước khi mở modal xác nhận xóa
    setDgChoXoa(dg)
    setShowXoa(true)
  }

  const xacNhanXoa = async () => {
    if (!dgChoXoa) return
    setDangXoa(true)
    try {
      await danhGiaService.xoaAdmin(dgChoXoa._id)
      toast.success('Đã xóa đánh giá')
      setShowXoa(false)
      taiDuLieu(trang, tuKhoa, tabDangChon, saoLoc)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Xóa thất bại')
    } finally {
      setDangXoa(false)
    }
  }

  return (
    <div className="admin-page">
      <AdminHeader searchValue={tuKhoa} onSearchChange={timKiem} searchPlaceholder="Tìm nội dung bình luận..." />

      <div className="admin-page__body">
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Đánh giá & bình luận</h1>
            <p className="admin-page__subtitle">Kiểm duyệt đánh giá sản phẩm từ khách hàng trên toàn hệ thống.</p>
          </div>
        </div>

        <DanhGiaStatCards thongKe={thongKe} />

        <div className="admin-panel">
          <DanhGiaToolbar
            tabDangChon={tabDangChon}
            setTabDangChon={setTabDangChon}
            saoLoc={saoLoc}
            setSaoLoc={setSaoLoc}
            soLuong={total}
          />

          <DanhGiaTable
            dangTai={dangTai}
            danhSachHienThi={danhSach}
            onAnHien={toggleAnHien}
            onXoa={moXacNhanXoa}
            onXemChiTiet={(dg) => { setDgXemChiTiet(dg); setShowChiTiet(true) }}
            trang={trang}
            setTrang={(p) => taiDuLieu(p, tuKhoa, tabDangChon, saoLoc)}
            tongSoTrang={tongSoTrang}
          />
        </div>
      </div>

      <DanhGiaDetailModal
        show={showChiTiet}
        onHide={() => { setShowChiTiet(false); setDgXemChiTiet(null) }}
        danhGia={dgXemChiTiet}
        onAnHien={toggleAnHien}
        onXoa={moXacNhanXoa}
      />

      <ConfirmModal
        show={showXoa} onHide={() => setShowXoa(false)}
        onConfirm={xacNhanXoa} loading={dangXoa}
        title="Xóa đánh giá"
        message="Đánh giá này sẽ bị xóa vĩnh viễn khỏi hệ thống. Bạn có chắc chắn?"
        confirmLabel="Xóa"
      />
    </div>
  )
}

export default DanhGiaManager
