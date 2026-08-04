import { useEffect, useMemo, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BiChevronRight, BiX, BiPackage, BiStar, BiSolidStar,
} from 'react-icons/bi'

import ProductCard from '../../components/user/ProductCard'
import { layDanhSachSPAPI } from '../../services/api'
import danhMucService, { laySoLuongSPTheoDanhMuc } from '../../services/danhMucService'

const SO_SP_MOI_TRANG = 12

const KHOANG_GIA = [
  { key: 'duoi-100',  label: 'Dưới 100.000đ',        gte: 0,       lte: 100000 },
  { key: '100-300',   label: '100.000đ - 300.000đ',   gte: 100000,  lte: 300000 },
  { key: '300-500',   label: '300.000đ - 500.000đ',   gte: 300000,  lte: 500000 },
  { key: 'tren-500',  label: 'Trên 500.000đ',         gte: 500000,  lte: null },
]

const MUC_DANH_GIA = [5, 4, 3]

const NHAN_NOI_BAT = [
  { key: 'khuyen_mai', label: 'Khuyến mãi' },
  { key: 'ban_chay',   label: 'Bán chạy' },
  { key: 'moi',        label: 'Mới' },
]

const TUY_CHON_SAP_XEP = [
  { value: '',            label: 'Phổ biến nhất' },
  { value: '-ngay_tao',   label: 'Mới nhất' },
  { value: 'gia',         label: 'Giá: Thấp đến cao' },
  { value: '-gia',        label: 'Giá: Cao đến thấp' },
  { value: '-diem_TB',    label: 'Đánh giá cao nhất' },
  { value: '-da_ban',     label: 'Bán chạy nhất' },
]

const ProductList = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const trang       = Number(searchParams.get('trang')) || 1
  const maDM         = searchParams.get('ma_DM') || ''
  const giaKey       = searchParams.get('gia') || ''
  const danhGia      = searchParams.get('danh_gia') || ''
  const nhan         = searchParams.get('nhan') || ''
  const sapXep       = searchParams.get('sap_xep') || ''
  const tuKhoa       = searchParams.get('tim_kiem') || ''

  const [sanPham, setSanPham]   = useState([])
  const [total, setTotal]       = useState(0)
  const [tongTrang, setTongTrang] = useState(1)
  const [dangTai, setDangTai]   = useState(true)

  const [danhMucList, setDanhMucList] = useState([])
  const [demTheoDanhMuc, setDemTheoDanhMuc] = useState({})

  // Cập nhật 1 (hoặc nhiều) tham số trên URL, luôn reset về trang 1 trừ khi
  // chính tham số đang đổi là "trang"
  const capNhatBoLoc = useCallback((thayDoi) => {
    setSearchParams((prev) => {
      const moi = new URLSearchParams(prev)
      Object.entries(thayDoi).forEach(([key, val]) => {
        if (val === '' || val === null || val === undefined) moi.delete(key)
        else moi.set(key, val)
      })
      if (!('trang' in thayDoi)) moi.set('trang', '1')
      return moi
    })
  }, [setSearchParams])

  // ── Tải danh mục (kèm số lượng sản phẩm mỗi danh mục) ──
  useEffect(() => {
    danhMucService.layTatCaDropdown()
      .then((res) => setDanhMucList(res.data?.data || []))
      .catch(() => setDanhMucList([]))

    laySoLuongSPTheoDanhMuc()
      .then(setDemTheoDanhMuc)
      .catch(() => setDemTheoDanhMuc({}))
  }, [])

  // ── Tải sản phẩm theo bộ lọc hiện tại ──
  useEffect(() => {
    const params = { page: trang, limit: SO_SP_MOI_TRANG }

    if (tuKhoa) params.keyword = tuKhoa
    if (maDM)   params.ma_DM   = maDM

    const khoang = KHOANG_GIA.find((k) => k.key === giaKey)
    if (khoang) {
      params['gia[gte]'] = khoang.gte
      if (khoang.lte !== null) params['gia[lte]'] = khoang.lte
    }

    if (danhGia) params['diem_TB[gte]'] = danhGia
    if (nhan === 'khuyen_mai') params['phan_tram_giam[gt]'] = 0

    // Nhãn "Bán chạy" / "Mới" ưu tiên hơn lựa chọn sắp xếp thủ công (nếu có)
    if (nhan === 'ban_chay')      params.sort = '-da_ban'
    else if (nhan === 'moi')      params.sort = '-ngay_tao'
    else if (sapXep)              params.sort = sapXep

    setDangTai(true)
    layDanhSachSPAPI(params)
      .then((res) => {
        setSanPham(res.data?.data || [])
        setTotal(res.data?.total || 0)
        setTongTrang(res.data?.tong_trang || 1)
      })
      .catch(() => { setSanPham([]); setTotal(0); setTongTrang(1) })
      .finally(() => setDangTai(false))
  }, [trang, maDM, giaKey, danhGia, nhan, sapXep, tuKhoa])

  const tenDanhMucDangChon = useMemo(
    () => danhMucList.find((dm) => dm._id === maDM)?.ten_DM || '',
    [danhMucList, maDM]
  )

  const coBoLoc = !!(maDM || giaKey || danhGia || nhan || tuKhoa)

  const xoaTatCaBoLoc = () => setSearchParams({})

  const danhSachTrang = useMemo(() => {
    if (tongTrang <= 1) return [1]
    const arr = [1]
    for (let i = trang - 1; i <= trang + 1; i++) {
      if (i > 1 && i < tongTrang) arr.push(i)
    }
    if (tongTrang > 1) arr.push(tongTrang)
    return [...new Set(arr)].sort((a, b) => a - b)
  }, [trang, tongTrang])

  return (
    <div className="pl-page">
      {/* Breadcrumb */}
      <div className="pl-breadcrumb">
        <div className="pl-breadcrumb__inner">
          <Link to="/">Trang chủ</Link>
          <BiChevronRight />
          {tenDanhMucDangChon
            ? <><Link to="/san-pham">Sản phẩm</Link><BiChevronRight /><span>{tenDanhMucDangChon}</span></>
            : <span>Sản phẩm</span>}
        </div>
      </div>

      <div className="pl-inner">
        {/* ── Sidebar bộ lọc ── */}
        <aside className="pl-sidebar">
          <div className="pl-sidebar__head">
            <strong>Bộ lọc</strong>
            {coBoLoc && (
              <button type="button" className="pl-filter-tag" onClick={xoaTatCaBoLoc}>
                Xóa tất cả <BiX />
              </button>
            )}
          </div>

          <div className="pl-sidebar__section">
            <div className="pl-sidebar__title">Danh mục</div>
            <ul className="pl-filter-list">
              <li>
                <button
                  type="button"
                  className={'pl-filter-item' + (!maDM ? ' pl-filter-item--active' : '')}
                  onClick={() => capNhatBoLoc({ ma_DM: '' })}
                >
                  <span>Tất cả</span>
                </button>
              </li>
              {danhMucList.map((dm) => (
                <li key={dm._id}>
                  <button
                    type="button"
                    className={'pl-filter-item' + (maDM === dm._id ? ' pl-filter-item--active' : '')}
                    onClick={() => capNhatBoLoc({ ma_DM: dm._id })}
                  >
                    <span>{dm.ten_DM}</span>
                    <em>{demTheoDanhMuc[dm._id] || 0}</em>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="pl-sidebar__section">
            <div className="pl-sidebar__title">Mức giá</div>
            <ul className="pl-filter-list">
              <li>
                <button
                  type="button"
                  className={'pl-filter-item' + (!giaKey ? ' pl-filter-item--active' : '')}
                  onClick={() => capNhatBoLoc({ gia: '' })}
                >
                  <span>Tất cả</span>
                </button>
              </li>
              {KHOANG_GIA.map((k) => (
                <li key={k.key}>
                  <button
                    type="button"
                    className={'pl-filter-item' + (giaKey === k.key ? ' pl-filter-item--active' : '')}
                    onClick={() => capNhatBoLoc({ gia: k.key })}
                  >
                    <span>{k.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="pl-sidebar__section">
            <div className="pl-sidebar__title">Đánh giá</div>
            <ul className="pl-filter-list">
              {MUC_DANH_GIA.map((sao) => (
                <li key={sao}>
                  <button
                    type="button"
                    className={'pl-filter-item pl-filter-item--rating' + (danhGia === String(sao) ? ' pl-filter-item--active' : '')}
                    onClick={() => capNhatBoLoc({ danh_gia: danhGia === String(sao) ? '' : String(sao) })}
                  >
                    <span className="pl-stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        i < sao ? <BiSolidStar key={i} /> : <BiStar key={i} />
                      ))}
                    </span>
                    <em>&amp; trở lên</em>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="pl-sidebar__section">
            <div className="pl-sidebar__title">Nhãn nổi bật</div>
            <div className="pl-tag-list">
              {NHAN_NOI_BAT.map((n) => (
                <button
                  key={n.key}
                  type="button"
                  className={'pl-tag' + (nhan === n.key ? ' pl-tag--active' : '')}
                  onClick={() => capNhatBoLoc({ nhan: nhan === n.key ? '' : n.key })}
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Danh sách sản phẩm ── */}
        <main className="pl-main">
          <div className="pl-toolbar">
            <div>
              <h1 className="pl-title">Danh mục sản phẩm</h1>
              <p className="pl-count">
                {dangTai ? 'Đang tải...' : `Hiển thị ${sanPham.length} trên tổng ${total} sản phẩm`}
              </p>
            </div>

            <select
              className="pl-sort-select"
              value={sapXep}
              disabled={nhan === 'ban_chay' || nhan === 'moi'}
              onChange={(e) => capNhatBoLoc({ sap_xep: e.target.value })}
            >
              {TUY_CHON_SAP_XEP.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {coBoLoc && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {tuKhoa && (
                <span className="pl-filter-tag">
                  Từ khóa: "{tuKhoa}"
                  <button type="button" onClick={() => capNhatBoLoc({ tim_kiem: '' })}><BiX /></button>
                </span>
              )}
              {tenDanhMucDangChon && (
                <span className="pl-filter-tag">
                  {tenDanhMucDangChon}
                  <button type="button" onClick={() => capNhatBoLoc({ ma_DM: '' })}><BiX /></button>
                </span>
              )}
              {giaKey && (
                <span className="pl-filter-tag">
                  {KHOANG_GIA.find((k) => k.key === giaKey)?.label}
                  <button type="button" onClick={() => capNhatBoLoc({ gia: '' })}><BiX /></button>
                </span>
              )}
              {danhGia && (
                <span className="pl-filter-tag">
                  {danhGia} sao trở lên
                  <button type="button" onClick={() => capNhatBoLoc({ danh_gia: '' })}><BiX /></button>
                </span>
              )}
              {nhan && (
                <span className="pl-filter-tag">
                  {NHAN_NOI_BAT.find((n) => n.key === nhan)?.label}
                  <button type="button" onClick={() => capNhatBoLoc({ nhan: '' })}><BiX /></button>
                </span>
              )}
            </div>
          )}

          {dangTai && (
            <div className="product-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="product-card" style={{ height: 300, opacity: .5 }} />
              ))}
            </div>
          )}

          {!dangTai && sanPham.length === 0 && (
            <div className="pl-empty">
              <BiPackage size={48} color="var(--color-primary)" />
              <h5>Không tìm thấy sản phẩm phù hợp</h5>
              <p>Hãy thử bỏ bớt bộ lọc hoặc tìm kiếm với từ khóa khác.</p>
              {coBoLoc && (
                <button type="button" className="btn-fruit-primary" onClick={xoaTatCaBoLoc}>
                  Xóa tất cả bộ lọc
                </button>
              )}
            </div>
          )}

          {!dangTai && sanPham.length > 0 && (
            <>
              <div className="product-grid">
                {sanPham.map((sp) => <ProductCard key={sp._id} sanPham={sp} />)}
              </div>

              {tongTrang > 1 && (
                <div className="pl-pagination">
                  <button
                    type="button" className="pl-page-btn"
                    disabled={trang <= 1}
                    onClick={() => capNhatBoLoc({ trang: String(trang - 1) })}
                  >
                    ‹
                  </button>

                  {danhSachTrang.map((t, i) => {
                    const gapTruoc = i > 0 && t - danhSachTrang[i - 1] > 1
                    return (
                      <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {gapTruoc && <span className="pl-page-ellipsis">…</span>}
                        <button
                          type="button"
                          className={'pl-page-btn' + (t === trang ? ' pl-page-btn--active' : '')}
                          onClick={() => capNhatBoLoc({ trang: String(t) })}
                        >
                          {t}
                        </button>
                      </span>
                    )
                  })}

                  <button
                    type="button" className="pl-page-btn"
                    disabled={trang >= tongTrang}
                    onClick={() => capNhatBoLoc({ trang: String(trang + 1) })}
                  >
                    ›
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default ProductList
