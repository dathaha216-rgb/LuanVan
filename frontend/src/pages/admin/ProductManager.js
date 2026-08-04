import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { BiPlus } from 'react-icons/bi'

import AdminHeader from '../../components/layout/AdminHeader'
import ConfirmModal from '../../components/admin/ConfirmModal'
import { productService } from '../../services/productService'
import { danhMucService } from '../../services/danhMucService'

import ChiTietModal from '../../components/admin/ProductManager/ChiTietModal'
import SanPhamFormModal from '../../components/admin/ProductManager/SanPhamFormModal'
import ProductStatCards from '../../components/admin/ProductManager/ProductStatCards'
import ProductToolbar from '../../components/admin/ProductManager/ProductToolbar'
import ProductTable from '../../components/admin/ProductManager/ProductTable'

const GIOI_HAN = 5

const ProductManager = () => {
  const [danhSach,    setDanhSach]    = useState([])
  const [danhMucList, setDanhMucList] = useState([])
  const [dangTai,     setDangTai]     = useState(true)
  const [thongKe,     setThongKe]     = useState({ tong: 0, dangKD: 0, sapHet: 0, giaTriKho: 0 })
  const [trang,       setTrang]       = useState(1)
  const [tongSoTrang, setTongSoTrang] = useState(1)
  const [total,       setTotal]       = useState(0)

  const [tuKhoa,      setTuKhoa]      = useState('')
  const [tabDangChon, setTabDangChon] = useState('tat_ca')
  const [locDanhMuc,  setLocDanhMuc]  = useState('')

  const [showForm,     setShowForm]     = useState(false)
  const [spDangSua,    setSpDangSua]    = useState(null)
  const [showXoa,      setShowXoa]      = useState(false)
  const [spChoXoa,     setSpChoXoa]     = useState(null)
  const [dangXoa,      setDangXoa]      = useState(false)
  const [showChiTiet,  setShowChiTiet]  = useState(false)
  const [spXemChiTiet, setSpXemChiTiet] = useState(null)

  const debounceRef    = useRef()
  // Ref để taiDuLieu đọc được state mới nhất mà không khai báo dependency
  const tuKhoaRef      = useRef(tuKhoa)
  const tabRef         = useRef(tabDangChon)
  const locDanhMucRef  = useRef(locDanhMuc)

  tuKhoaRef.current     = tuKhoa
  tabRef.current        = tabDangChon
  locDanhMucRef.current = locDanhMuc

  // ── Hàm tải dữ liệu ──────────────────────────────────────────────────────
  const taiDuLieu = async (trangMoi = 1, tuKhoaMoi) => {
    const tk  = tuKhoaMoi !== undefined ? tuKhoaMoi : tuKhoaRef.current
    const tab = tabRef.current
    const dm  = locDanhMucRef.current

    setDangTai(true)
    try {
      const res = await productService.layTatCaAdmin({
        trang:      trangMoi,
        gioi_han:   GIOI_HAN,
        tim_kiem:   tk  || undefined,
        ma_DM:      dm  || undefined,
        trang_thai: tab === 'tat_ca' ? undefined : tab,
      })
      const { data, total: t, tong_trang, thong_ke } = res.data
      setDanhSach(data || [])
      setTotal(t || 0)
      setTongSoTrang(tong_trang || 1)
      setTrang(trangMoi)
      if (thong_ke) setThongKe(thong_ke)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được sản phẩm')
    } finally {
      setDangTai(false)
    }
  }

  // Tải dropdown danh mục 1 lần
  useEffect(() => {
    danhMucService.layTatCaDropdown()
      .then(res => setDanhMucList(res.data?.data || []))
      .catch(() => {})
  }, [])

  // Load lần đầu — 1 useEffect duy nhất
  useEffect(() => {
    taiDuLieu(1)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Khi đổi tab hoặc lọc danh mục — reset về trang 1
  useEffect(() => {
    taiDuLieu(1)
  }, [tabDangChon, locDanhMuc]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleTimKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => taiDuLieu(1, val), 400)
  }

  const chuyenTrang = (so) => taiDuLieu(so)

  const tenDM = (sp) => {
    const id = sp.ma_DM?._id || sp.ma_DM
    return danhMucList.find(d => d._id === id)?.ten_DM || sp.ma_DM?.ten_DM || '—'
  }

  const toggleNoiBat = async (sp) => {
    try {
      const fd = new FormData()
      fd.append('noi_bat', !sp.noi_bat)
      await productService.capNhat(sp._id, fd)
      toast.success(sp.noi_bat ? 'Đã bỏ đánh dấu nổi bật' : 'Đã đánh dấu sản phẩm nổi bật')
      taiDuLieu(trang)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thất bại')
    }
  }

  const xacNhanXoa = async () => {
    if (!spChoXoa) return
    setDangXoa(true)
    try {
      await productService.xoa(spChoXoa._id)
      toast.success('Đã tắt kinh doanh sản phẩm')
      setShowXoa(false)
      taiDuLieu(trang)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Thất bại')
    } finally { setDangXoa(false) }
  }

  return (
    <div className="admin-page">
      <AdminHeader searchValue={tuKhoa} onSearchChange={handleTimKiem} searchPlaceholder="Tìm nhanh sản phẩm..." />

      <div className="admin-page__body">
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Quản lý sản phẩm</h1>
            <p className="admin-page__subtitle">Quản lý toàn bộ sản phẩm trái cây trong cửa hàng.</p>
          </div>
          <button className="btn-fruit-primary" onClick={() => { setSpDangSua(null); setShowForm(true) }}>
            <BiPlus /> Thêm sản phẩm
          </button>
        </div>

        <ProductStatCards thongKe={thongKe} />

        <div className="admin-panel">
          <ProductToolbar
            tabDangChon={tabDangChon}
            setTabDangChon={setTabDangChon}
            locDanhMuc={locDanhMuc}
            setLocDanhMuc={setLocDanhMuc}
            danhMucList={danhMucList}
            soLuong={total}
          />

          {/* ProductTable KHÔNG có phân trang bên trong — phân trang chỉ ở đây */}
          <ProductTable
            dangTai={dangTai}
            danhSachHienThi={danhSach}
            tenDM={tenDM}
            onXemChiTiet={(sp) => { setSpXemChiTiet(sp); setShowChiTiet(true) }}
            onSua={(sp)        => { setSpDangSua(sp); setShowForm(true) }}
            onXoa={(sp)        => { setSpChoXoa(sp);  setShowXoa(true) }}
            onToggleNoiBat={toggleNoiBat}
          />

          {/* Phân trang DUY NHẤT — không truyền trang/setTrang vào ProductTable nữa */}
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

      <ChiTietModal
        show={showChiTiet}
        onHide={() => { setShowChiTiet(false); setSpXemChiTiet(null) }}
        sanPham={spXemChiTiet}
      />
      <SanPhamFormModal
        show={showForm}
        onHide={() => setShowForm(false)}
        sanPham={spDangSua}
        danhMucList={danhMucList}
        onSaved={() => taiDuLieu(trang)}
      />
      <ConfirmModal
        show={showXoa}
        onHide={() => setShowXoa(false)}
        onConfirm={xacNhanXoa}
        loading={dangXoa}
        title="Tắt kinh doanh sản phẩm"
        message={`Sản phẩm "${spChoXoa?.ten_SP || ''}" sẽ bị ẩn. Bạn có chắc chắn?`}
        confirmLabel="Tắt kinh doanh"
      />
    </div>
  )
}

export default ProductManager