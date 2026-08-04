import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge } from 'react-bootstrap'
import toast from 'react-hot-toast'
import {
  BiArchive, BiBox, BiErrorCircle, BiTrendingDown,
  BiPlus, BiDownload, BiFilterAlt, BiRefresh, BiBot,
} from 'react-icons/bi'

import AdminHeader            from '../../components/layout/AdminHeader'
import TonKhoTable            from '../../components/admin/KhoManager/TonKhoTable'
import PhieuNhapTable         from '../../components/admin/KhoManager/PhieuNhapTable'
import TaoPhieuNhapModal      from '../../components/admin/KhoManager/TaoPhieuNhapModal'
import ChiTietPhieuNhapModal  from '../../components/admin/KhoManager/ChiTietPhieuNhapModal'
import API from '../../services/api'

const GIOI_HAN = 10

const TAB = [
  { key: 'ton_kho',    label: 'Tồn kho'     },
  { key: 'phieu_nhap', label: 'Phiếu nhập'  },
]

// ── Stat card (đồng bộ class với DanhMucManager / ProductManager) ────────────
const StatCard = ({ icon: Icon, iconCls, value, label, badge, badgeVariant }) => (
  <div className="stat-card">
    <div className={`stat-card__icon ${iconCls}`}><Icon /></div>
    <div className="d-flex align-items-baseline gap-2">
      <div className="stat-card__value">{value ?? '—'}</div>
      {badge && <Badge bg={badgeVariant || 'warning'} className="admin-badge">{badge}</Badge>}
    </div>
    <div className="stat-card__label">{label}</div>
  </div>
)

// ────────────────────────────────────────────────────────────────────────────
const KhoManager = () => {
  const [tabDangChon, setTabDangChon] = useState('ton_kho')

  // ── Tồn kho ──
  const [tonKho,    setTonKho]    = useState([])
  const [dangTaiTK, setDangTaiTK] = useState(false)
  const [trangTK,   setTrangTK]   = useState(1)
  const [tongTrangTK, setTongTrangTK] = useState(1)
  const [totalTK,   setTotalTK]   = useState(0)

  // ── Phiếu nhập ──
  const [phieuNhap,  setPhieuNhap]  = useState([])
  const [dangTaiPN,  setDangTaiPN]  = useState(false)
  const [trangPN,    setTrangPN]    = useState(1)
  const [tongTrangPN, setTongTrangPN] = useState(1)
  const [totalPN,    setTotalPN]    = useState(0)

  // ── Thống kê tóm tắt ──
  const [thongKe, setThongKe] = useState({
    tongSP: 0, sapHet: 0, tongPhieu: 0, tongTienThang: 0,
  })

  // ── Tìm kiếm ──
  const [tuKhoa,   setTuKhoa]   = useState('')
  const [locTK,    setLocTK]    = useState('tat_ca')   // tat_ca | sap_het | het_hang
  const debounceRef = useRef()

  // ── Modals ──
  const [showTaoPNModal,  setShowTaoPNModal]  = useState(false)
  const [showChiTietPN,   setShowChiTietPN]   = useState(false)
  const [phieuDangXem,    setPhieuDangXem]    = useState(null)

  // ── Tải tồn kho ──────────────────────────────────────────────────────────
  const taiTonKho = useCallback(async (trangMoi = 1, tuKhoaMoi = tuKhoa) => {
    setDangTaiTK(true)
    try {
      const params = {
        trang: trangMoi,
        gioi_han: GIOI_HAN,
      }
      // Lọc theo mức tồn kho: dùng API /ton-kho (trả full list) rồi tự slice
      // vì backend chưa có param page cho endpoint /ton-kho.
      // Để đơn giản, gọi /san-pham với filter so_luong_ton nếu cần.
      if (locTK === 'sap_het') {
        params.canh_bao = 'true'
        const r = await API.get('/phieu-nhap/ton-kho', { params: { canh_bao: 'true' } })
        const all = (r.data.data || []).filter(sp =>
          !tuKhoaMoi || sp.ten_SP.toLowerCase().includes(tuKhoaMoi.toLowerCase())
        )
        const start = (trangMoi - 1) * GIOI_HAN
        setTonKho(all.slice(start, start + GIOI_HAN))
        setTotalTK(all.length)
        setTongTrangTK(Math.ceil(all.length / GIOI_HAN) || 1)
        setTrangTK(trangMoi)
        return
      }

      // Lấy từ /san-pham với params thông thường
      const spParams = {
        page: trangMoi, limit: GIOI_HAN,
        keyword: tuKhoaMoi || undefined,
        // het_hang flag
        ...(locTK === 'het_hang' ? { so_luong_ton: 0 } : {}),
      }
      const r = await API.get('/san-pham', { params: spParams })
      setTonKho(r.data.data || [])
      setTotalTK(r.data.total || 0)
      setTongTrangTK(r.data.tong_trang || 1)
      setTrangTK(trangMoi)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được tồn kho')
    } finally {
      setDangTaiTK(false)
    }
  }, [tuKhoa, locTK])

  // ── Tải phiếu nhập ───────────────────────────────────────────────────────
  const taiPhieuNhap = useCallback(async (trangMoi = 1) => {
    setDangTaiPN(true)
    try {
      const r = await API.get('/phieu-nhap', {
        params: { trang: trangMoi, gioi_han: GIOI_HAN },
      })
      setPhieuNhap(r.data.data || [])
      setTotalPN(r.data.total || 0)
      const tp = Math.ceil((r.data.total || 0) / GIOI_HAN) || 1
      setTongTrangPN(tp)
      setTrangPN(trangMoi)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không tải được phiếu nhập')
    } finally {
      setDangTaiPN(false)
    }
  }, [])

  // ── Tải thống kê ─────────────────────────────────────────────────────────
  const taiThongKe = useCallback(async () => {
    try {
      const [rTK, rSapHet, rPN] = await Promise.all([
        API.get('/san-pham', { params: { limit: 1, page: 1 } }),
        API.get('/phieu-nhap/ton-kho', { params: { canh_bao: 'true' } }),
        API.get('/phieu-nhap', { params: { gioi_han: 1, trang: 1 } }),
      ])

      // Tổng tiền nhập tháng này từ phiếu nhập (20 phiếu gần nhất để tính)
      let tongTienThang = 0
      try {
        const now = new Date()
        const tuNgay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
        const rThang = await API.get('/phieu-nhap', { params: { gioi_han: 50, trang: 1, tu_ngay: tuNgay } })
        tongTienThang = (rThang.data.data || []).reduce((acc, p) => acc + (p.tong_tien_nhap || 0), 0)
      } catch {}

      setThongKe({
        tongSP:       rTK.data?.total   || 0,
        sapHet:       (rSapHet.data?.data || []).length,
        tongPhieu:    rPN.data?.total    || 0,
        tongTienThang,
      })
    } catch { /* bỏ qua */ }
  }, [])

  // ── Mount ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    taiTonKho(1)
    taiThongKe()
  }, [])

  useEffect(() => { taiTonKho(1, tuKhoa) }, [locTK])

  // ── Debounce tìm kiếm ─────────────────────────────────────────────────────
  const handleTimKiem = (val) => {
    setTuKhoa(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (tabDangChon === 'ton_kho') taiTonKho(1, val)
    }, 400)
  }

  // ── Chuyển tab ────────────────────────────────────────────────────────────
  const chuyenTab = (key) => {
    setTabDangChon(key)
    if (key === 'phieu_nhap' && phieuNhap.length === 0) taiPhieuNhap(1)
  }

  // ── Sau khi tạo phiếu nhập thành công ────────────────────────────────────
  const handleSavedPhieu = async () => {
    await Promise.all([taiTonKho(1), taiPhieuNhap(1), taiThongKe()])
    // Chuyển sang tab tồn kho để thấy ngay kết quả cập nhật
    setTabDangChon('phieu_nhap')
  }

  const fmtTien = (n) => {
    if (!n) return '0đ'
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + ' tr.đ'
    return n.toLocaleString('vi-VN') + 'đ'
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="admin-page">
      <AdminHeader
        searchValue={tuKhoa}
        onSearchChange={handleTimKiem}
        searchPlaceholder="Tìm kiếm sản phẩm trong kho..."
      />

      <div className="admin-page__body">
        {/* Tiêu đề + nút hành động */}
        <div className="admin-page__title-row">
          <div>
            <h1 className="admin-page__title">Quản lý kho</h1>
            <p className="admin-page__subtitle">
              Theo dõi tồn kho, nhập hàng và kiểm soát lượng sản phẩm trong hệ thống.
            </p>
          </div>
          <div className="d-flex gap-2">
            <button
              className="admin-icon-btn"
              title="Làm mới dữ liệu"
              onClick={() => { taiTonKho(1); taiPhieuNhap(1); taiThongKe() }}
            >
              <BiRefresh size={16} />
            </button>
            <button className="btn-fruit-primary" onClick={() => setShowTaoPNModal(true)}>
              <BiPlus /> Tạo phiếu nhập
            </button>
          </div>
        </div>

        {/* Stat Cards — 4 ô, giống DanhMucManager */}
        <div className="stat-cards">
          <StatCard
            icon={BiArchive} iconCls="stat-card__icon--green"
            value={thongKe.tongSP} label="Tổng sản phẩm trong kho"
          />
          <StatCard
            icon={BiErrorCircle} iconCls="stat-card__icon--orange"
            value={thongKe.sapHet} label="Sản phẩm sắp hết (≤ 10)"
            badge={thongKe.sapHet > 0 ? 'Cần nhập' : null} badgeVariant="warning"
          />
          <StatCard
            icon={BiBox} iconCls="stat-card__icon--green"
            value={thongKe.tongPhieu} label="Tổng phiếu nhập đã tạo"
          />
          <StatCard
            icon={BiTrendingDown} iconCls="stat-card__icon--orange"
            value={fmtTien(thongKe.tongTienThang)} label="Tiền nhập kho tháng này"
          />
        </div>

        {/* Panel chính */}
        <div className="admin-panel">
          {/* Toolbar: Tabs + bộ lọc + công cụ */}
          <div className="admin-panel__toolbar">
            <div className="admin-tabs">
              {TAB.map(t => (
                <button
                  key={t.key}
                  className={'admin-tabs__btn' + (tabDangChon === t.key ? ' admin-tabs__btn--active' : '')}
                  onClick={() => chuyenTab(t.key)}
                >
                  {t.label}
                </button>
              ))}

              {/* Bộ lọc nhanh tồn kho — chỉ hiện khi ở tab Tồn kho */}
              {tabDangChon === 'ton_kho' && (
                <div className="d-flex align-items-center gap-1 ms-2">
                  {[
                    { key: 'tat_ca',   label: 'Tất cả' },
                    { key: 'sap_het',  label: 'Sắp hết', variant: 'warning' },
                    { key: 'het_hang', label: 'Hết hàng', variant: 'danger' },
                  ].map(f => (
                    <button
                      key={f.key}
                      onClick={() => setLocTK(f.key)}
                      style={{
                        fontSize: 12, padding: '4px 10px', borderRadius: 999,
                        border: '1px solid var(--color-border)',
                        background: locTK === f.key ? (f.variant === 'warning' ? '#ff6f00' : f.variant === 'danger' ? '#c62828' : 'var(--color-primary)') : '#fff',
                        color: locTK === f.key ? '#fff' : 'var(--color-text-muted)',
                        cursor: 'pointer', fontWeight: locTK === f.key ? 600 : 400,
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              <span className="admin-panel__count">
                {tabDangChon === 'ton_kho'
                  ? `${totalTK} sản phẩm • trang ${trangTK}/${tongTrangTK}`
                  : `${totalPN} phiếu • trang ${trangPN}/${tongTrangPN}`}
              </span>
            </div>

            <div className="admin-panel__tools">
              <button className="admin-icon-btn" title="Bộ lọc nâng cao"><BiFilterAlt /></button>
              <button className="admin-icon-btn" title="Xuất Excel"><BiDownload /></button>
            </div>
          </div>

          {/* Nội dung tab */}
          {tabDangChon === 'ton_kho' && (
            <TonKhoTable
              danhSach={tonKho}
              dangTai={dangTaiTK}
              trang={trangTK}
              tongSoTrang={tongTrangTK}
              onChuyenTrang={(p) => taiTonKho(p)}
            />
          )}

          {tabDangChon === 'phieu_nhap' && (
            <PhieuNhapTable
              danhSach={phieuNhap}
              dangTai={dangTaiPN}
              trang={trangPN}
              tongSoTrang={tongTrangPN}
              onChuyenTrang={(p) => taiPhieuNhap(p)}
              onXemChiTiet={(phieu) => {
                setPhieuDangXem(phieu._id)
                setShowChiTietPN(true)
              }}
            />
          )}
        </div>

        {/* AI Suggestion banner — đồng bộ với DanhMucManager */}
        {thongKe.sapHet > 0 && (
          <div className="ai-suggest-card">
            <div className="ai-suggest-card__icon"><BiBot /></div>
            <div className="ai-suggest-card__content">
              <div className="ai-suggest-card__title">Gợi ý từ AI Health Consult</div>
              <p className="ai-suggest-card__text">
                Hiện có <strong>{thongKe.sapHet} sản phẩm</strong> sắp hết hàng (tồn kho ≤ 10).
                Bạn nên tạo phiếu nhập để bổ sung hàng trước khi ảnh hưởng đến doanh số.
                AI gợi ý ưu tiên nhập các sản phẩm đang bán chạy nhất trong tuần qua.
              </p>
            </div>
            <button className="ai-suggest-card__btn" onClick={() => setShowTaoPNModal(true)}>
              Tạo phiếu nhập ngay
            </button>
          </div>
        )}
      </div>

      {/* Modal tạo phiếu nhập */}
      <TaoPhieuNhapModal
        show={showTaoPNModal}
        onHide={() => setShowTaoPNModal(false)}
        onSaved={handleSavedPhieu}
      />

      {/* Modal xem chi tiết phiếu nhập */}
      <ChiTietPhieuNhapModal
        show={showChiTietPN}
        onHide={() => { setShowChiTietPN(false); setPhieuDangXem(null) }}
        phieuId={phieuDangXem}
      />
    </div>
  )
}

export default KhoManager
