import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Accordion } from 'react-bootstrap'
import toast from 'react-hot-toast'
import {
  BiCart, BiHeart, BiHeartCircle, BiStar, BiChevronRight,
  BiPackage, BiSolidTruck, BiMinus, BiPlus, BiLeaf, BiGroup, BiImage,
} from 'react-icons/bi'

import ProductCard from '../../components/user/ProductCard'
import useAuthStore from '../../store/authStore'
import useCartStore from '../../store/cartStore'
import { productService } from '../../services/productService'
import { danhGiaService } from '../../services/danhGiaService'
import { yeuThichService } from '../../services/yeuThichService'
import ConfirmModal from '../../components/admin/ConfirmModal'
import { themGioHangAPI, capNhatGioHangAPI, layGioHangAPI } from '../../services/api'

const DINH_DUONG_HIEN_THI = [
  { key: 'calo',      nhan: 'Calo' },
  { key: 'vitamin_c', nhan: 'Vitamin C' },
  { key: 'kali',      nhan: 'Kali' },
  { key: 'chat_xo',   nhan: 'Chất xơ' },
]

const ProductDetail = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, userInfo } = useAuthStore()
  const { setCart } = useCartStore()

  const [sanPham, setSanPham] = useState(null)
  const [lienQuan, setLienQuan] = useState([])
  const [danhGia, setDanhGia] = useState([])
  const [dangTai, setDangTai] = useState(true)
  const [anhDangChon, setAnhDangChon] = useState(0)
  const [soLuong, setSoLuong] = useState(1)
  const [soLuongInput, setSoLuongInput] = useState('1')
  const [daYeuThich, setDaYeuThich] = useState(false)
  const [dangThem, setDangThem] = useState(false)

  // ── Đánh giá & bình luận (chỉ HIỂN THỊ - viết đánh giá thực hiện ở trang
  // "Đơn hàng của tôi" sau khi đơn được giao, giống Shopee) ──
  const [xemTatCaDanhGia, setXemTatCaDanhGia] = useState(false)
  const [showXacNhanXoaDG, setShowXacNhanXoaDG] = useState(false)
  const [dangXoaDanhGia, setDangXoaDanhGia] = useState(false)
  // Theo dõi riêng từng ảnh đại diện bị lỗi/404 trong danh sách đánh giá
  // (không thể dùng 1 state boolean chung như Header.js vì đây là danh sách
  // nhiều người dùng khác nhau, mỗi ảnh cần tự rớt về chữ cái đầu độc lập).
  const [anhDanhGiaLoi, setAnhDanhGiaLoi] = useState(new Set())

  useEffect(() => {
    setDangTai(true)
    setAnhDangChon(0)
    setSoLuong(1)
    setSoLuongInput('1')

    productService.layChiTiet(slug).then(async (res) => {
      const sp = res.data?.data
      setSanPham(sp)
      if (!sp) return

      const maDM = sp.ma_DM?._id || sp.ma_DM
      const [resLienQuan, resDanhGia] = await Promise.all([
        maDM
          ? productService.layDanhSach({ ma_DM: maDM, limit: 5 }).catch(() => ({ data: { data: [] } }))
          : Promise.resolve({ data: { data: [] } }),
        danhGiaService.layTheoSanPham(sp._id).catch(() => ({ data: { data: [] } })),
      ])
      setLienQuan((resLienQuan.data?.data || []).filter(sp2 => sp2._id !== sp._id).slice(0, 4))
      setDanhGia(resDanhGia.data?.data || [])

      if (isAuthenticated) {
        yeuThichService.kiemTra(sp._id)
          .then(r => setDaYeuThich(r.data?.da_yeu_thich || false))
          .catch(() => {})
      }
    }).catch(() => {
      toast.error('Không tìm thấy sản phẩm')
    }).finally(() => setDangTai(false))
  }, [slug, isAuthenticated])

  if (dangTai) return <div className="container py-5 text-center text-muted">Đang tải...</div>
  if (!sanPham) return <div className="container py-5 text-center text-muted">Không tìm thấy sản phẩm.</div>

  const anhList = (sanPham.hinh_anh || []).map(a => typeof a === 'string' ? a : a?.url).filter(Boolean)
  const giaGoc = sanPham.gia_goc || 0
  const coGiam = giaGoc > sanPham.gia
  const phanTramGiam = sanPham.phan_tram_giam || (coGiam ? Math.round((1 - sanPham.gia / giaGoc) * 100) : 0)
  const dd = sanPham.dinh_duong || {}
  const conHang = sanPham.so_luong_ton > 0
  // "hộp" -> "hộp" | "hộp" + quy_cach="500g" -> "hộp (500g)" - giúp khách biết
  // rõ 1 đơn vị họ đang mua tương đương bao nhiêu gram/ml, không phải đoán mò.
  const donViHienThi = sanPham.quy_cach ? `${sanPham.don_vi} (${sanPham.quy_cach})` : sanPham.don_vi

  const doiSoLuong = (delta) => {
    setSoLuong(prev => {
      const moi = Math.min(Math.max(1, prev + delta), sanPham.so_luong_ton || 1)
      setSoLuongInput(String(moi))
      return moi
    })
  }

  // Cho phép gõ trực tiếp số lượng (thay vì chỉ bấm +/-) - hữu ích khi mua
  // số lượng lớn. Trong lúc gõ chỉ lưu chuỗi thô (cho phép rỗng tạm thời),
  // chỉ chốt & clamp giá trị khi rời khỏi ô nhập hoặc nhấn Enter.
  const onChangeSoLuongInput = (e) => {
    const gt = e.target.value
    if (gt === '' || /^\d+$/.test(gt)) setSoLuongInput(gt)
  }

  const chotSoLuongInput = () => {
    let n = parseInt(soLuongInput, 10)
    if (Number.isNaN(n) || n < 1) n = 1
    const toiDa = sanPham.so_luong_ton || 1
    // KHÔNG tự động ép về số lượng tối đa của kho - chỉ cảnh báo, để người
    // dùng tự nhập lại đúng số lượng. Nút "Thêm giỏ"/"Mua ngay" sẽ chặn lại
    // (xem themVaoGio) nếu số lượng lúc bấm vẫn đang vượt tồn kho.
    if (n > toiDa) toast.error(`Kho chỉ còn ${toiDa} ${donViHienThi}, vui lòng nhập lại số lượng`)
    setSoLuong(n)
    setSoLuongInput(String(n))
  }

  const themVaoGio = async (chuyenHuong) => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để mua hàng')
      navigate('/dang-nhap')
      return
    }
    if (soLuong > (sanPham.so_luong_ton || 1)) {
      toast.error(`Kho chỉ còn ${sanPham.so_luong_ton} ${donViHienThi}, vui lòng nhập lại số lượng`)
      return
    }
    setDangThem(true)
    try {
      if (chuyenHuong) {
        // "Mua ngay": phải đặt ĐÚNG số lượng vừa chọn trên trang này cho sản
        // phẩm trong giỏ hàng - KHÔNG được cộng dồn với số lượng đã có sẵn từ
        // trước (nếu sản phẩm này trót đã có trong giỏ). Trước đây gọi thẳng
        // themGioHangAPI (luôn +=) nên bấm "mua ngay 3" khi giỏ đã có sẵn 2
        // sẽ ra 5, rồi trang thanh toán lại lấy nguyên cả giỏ để đặt hàng.
        const resGioHienTai = await layGioHangAPI()
        const daCoTrongGio = (resGioHienTai.data?.data?.san_pham || [])
          .some(i => (i.ma_SP?._id || i.ma_SP) === sanPham._id)

        if (daCoTrongGio) {
          await capNhatGioHangAPI(sanPham._id, { so_luong: soLuong })
        } else {
          await themGioHangAPI({ ma_SP: sanPham._id, so_luong: soLuong })
        }

        const res = await layGioHangAPI()
        setCart(res.data?.data || {})
        toast.success('Đang chuyển tới thanh toán...')
        // Chỉ chọn ĐÚNG sản phẩm này để thanh toán, các sản phẩm khác đang có
        // sẵn trong giỏ hàng (nếu có) sẽ không bị gộp vào đơn hàng này.
        navigate('/dat-hang', { state: { maSPDaChon: [sanPham._id] } })
      } else {
        await themGioHangAPI({ ma_SP: sanPham._id, so_luong: soLuong })
        const res = await layGioHangAPI()
        setCart(res.data?.data || {})
        toast.success('Đã thêm vào giỏ hàng')
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không thể thêm vào giỏ hàng')
    } finally {
      setDangThem(false)
    }
  }

  const danhGiaCuaToi = danhGia.find(dg => String(dg.ma_ND?._id) === String(userInfo?._id))

  // Tải lại cả đánh giá lẫn sản phẩm (điểm TB + số lượng đánh giá được backend
  // tính lại sau mỗi lần thêm/xóa, cần đồng bộ lại phần hiển thị ở đầu trang)
  const taiLaiDanhGiaVaSanPham = async () => {
    const [resSP, resDG] = await Promise.all([
      productService.layChiTiet(slug),
      danhGiaService.layTheoSanPham(sanPham._id),
    ])
    if (resSP.data?.data) setSanPham(resSP.data.data)
    setDanhGia(resDG.data?.data || [])
  }

  const xoaDanhGiaCuaMinh = async () => {
    if (!danhGiaCuaToi) return
    setDangXoaDanhGia(true)
    try {
      await danhGiaService.xoa(danhGiaCuaToi._id)
      toast.success('Đã xóa đánh giá của bạn')
      setShowXacNhanXoaDG(false)
      await taiLaiDanhGiaVaSanPham()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Xóa đánh giá thất bại')
    } finally {
      setDangXoaDanhGia(false)
    }
  }

  const toggleYeuThich = async () => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập')
      navigate('/dang-nhap')
      return
    }
    try {
      const res = await yeuThichService.toggle(sanPham._id)
      setDaYeuThich(res.data?.da_yeu_thich || false)
      toast.success(res.data?.message || '')
    } catch {
      toast.error('Có lỗi xảy ra, vui lòng thử lại')
    }
  }

  return (
    <div className="container product-detail-page">
      {/* ── Breadcrumb ── */}
      <div className="pd-breadcrumb">
        <Link to="/">Trang chủ</Link> <BiChevronRight />
        {sanPham.ma_DM?.ten_DM && (
          <>
            <Link to={`/san-pham?ma_DM=${sanPham.ma_DM._id || sanPham.ma_DM}`}>{sanPham.ma_DM.ten_DM}</Link>
            <BiChevronRight />
          </>
        )}
        <span>{sanPham.ten_SP}</span>
      </div>

      <div className="pd-main">
        {/* ── Gallery ── */}
        <div className="pd-gallery">
          <div className="pd-gallery__main">
            {anhList.length > 0
              ? <img src={anhList[anhDangChon]} alt={sanPham.ten_SP} />
              : <BiImage size={64} color="#ccc" />}
          </div>
          {anhList.length > 1 && (
            <div className="pd-gallery__thumbs">
              {anhList.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  className={'pd-gallery__thumb' + (i === anhDangChon ? ' pd-gallery__thumb--active' : '')}
                  onClick={() => setAnhDangChon(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Thông tin ── */}
        <div className="pd-info">
          {sanPham.noi_bat && <span className="shop-badge shop-badge--hot mb-2">Bán chạy nhất</span>}
          <h1 className="pd-info__title">{sanPham.ten_SP}</h1>

          <div className="pd-info__meta">
            {sanPham.diem_TB > 0 && (
              <span className="pd-info__rating"><BiStar /> {sanPham.diem_TB.toFixed(1)} ({sanPham.so_danh_gia} đánh giá)</span>
            )}
            {sanPham.da_ban > 0 && <span className="text-muted">Đã bán {sanPham.da_ban}</span>}
          </div>

          <div className="pd-info__price-row">
            <span className="pd-info__price">{Number(sanPham.gia).toLocaleString('vi-VN')}₫</span>
            <span className="text-muted" style={{ fontSize: 14 }}>/{donViHienThi}</span>
            {coGiam && (
              <>
                <span className="pd-info__price-old">{Number(giaGoc).toLocaleString('vi-VN')}₫</span>
                <span className="shop-badge shop-badge--danger">-{phanTramGiam}%</span>
              </>
            )}
          </div>

          <div className="pd-info__stock-box">
            <div className="d-flex align-items-center gap-2">
              <BiPackage color={conHang ? 'var(--color-primary)' : '#c62828'} />
              <span>
                Tình trạng: <strong>{conHang ? `Còn hàng (${sanPham.so_luong_ton} ${donViHienThi} sẵn có)` : 'Hết hàng'}</strong>
              </span>
            </div>
            <div className="d-flex align-items-center gap-2 mt-1">
              <BiSolidTruck />
              <span className="text-muted">Sản phẩm được vận chuyển bằng đường lạnh, cam kết tươi ngon trong vòng 24h.</span>
            </div>
          </div>

          <div className="pd-info__qty-row">
            <span>Số lượng ({donViHienThi}):</span>
            <div className="pd-info__qty-control">
              <button type="button" onClick={() => doiSoLuong(-1)}><BiMinus /></button>
              <input
                type="text"
                inputMode="numeric"
                className="pd-info__qty-input"
                value={soLuongInput}
                onChange={onChangeSoLuongInput}
                onBlur={chotSoLuongInput}
                onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }}
              />
              <button type="button" onClick={() => doiSoLuong(1)}><BiPlus /></button>
            </div>
          </div>

          <div className="pd-info__actions">
            <button className="btn-fruit-primary flex-fill" disabled={!conHang || dangThem} onClick={() => themVaoGio(false)}>
              <BiCart /> Thêm vào giỏ
            </button>
            <button className="pd-info__buy-now flex-fill" disabled={!conHang || dangThem} onClick={() => themVaoGio(true)}>
              Mua ngay
            </button>
          </div>

          <button className="pd-info__wishlist-btn" onClick={toggleYeuThich}>
            {daYeuThich ? <BiHeartCircle color="#c62828" /> : <BiHeart />}
            {daYeuThich ? 'Đã lưu vào yêu thích' : 'Lưu vào yêu thích'}
          </button>
        </div>
      </div>

      {/* ── Accordion thông tin chi tiết ── */}
      <Accordion defaultActiveKey="1" alwaysOpen className="pd-accordion">
        <Accordion.Item eventKey="0">
          <Accordion.Header>Mô tả sản phẩm</Accordion.Header>
          <Accordion.Body>
            {sanPham.mo_ta || sanPham.mo_ta_ngan || 'Chưa có mô tả cho sản phẩm này.'}
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="1">
          <Accordion.Header>Thông tin dinh dưỡng (trên 100g)</Accordion.Header>
          <Accordion.Body>
            <div className="pd-nutrition-grid">
              {DINH_DUONG_HIEN_THI.map(({ key, nhan }) => (
                <div key={key} className="pd-nutrition-grid__item">
                  <div className="pd-nutrition-grid__value">{dd[key] || '—'}</div>
                  <div className="pd-nutrition-grid__label">{nhan}</div>
                </div>
              ))}
            </div>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="2">
          <Accordion.Header><BiLeaf className="me-1" />Lợi ích sức khỏe</Accordion.Header>
          <Accordion.Body>
            {dd.loi_ich?.length > 0 ? (
              <div className="d-flex flex-wrap gap-2">
                {dd.loi_ich.map((li, i) => <span key={i} className="pd-tag pd-tag--green">✓ {li}</span>)}
              </div>
            ) : <span className="text-muted">Chưa có dữ liệu.</span>}
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="3">
          <Accordion.Header><BiGroup className="me-1" />Đối tượng khuyến dùng & hạn chế</Accordion.Header>
          <Accordion.Body>
            {dd.doi_tuong_phu_hop?.length > 0 && (
              <div className="mb-2">
                <div className="fw-semibold mb-1" style={{ fontSize: 13, color: '#1565c0' }}>Phù hợp với</div>
                <div className="d-flex flex-wrap gap-2">
                  {dd.doi_tuong_phu_hop.map((dt, i) => <span key={i} className="pd-tag pd-tag--blue">{dt}</span>)}
                </div>
              </div>
            )}
            {dd.doi_tuong_han_che?.length > 0 && (
              <div>
                <div className="fw-semibold mb-1" style={{ fontSize: 13, color: '#c62828' }}>Nên hạn chế với</div>
                <div className="d-flex flex-wrap gap-2">
                  {dd.doi_tuong_han_che.map((dt, i) => <span key={i} className="pd-tag pd-tag--red">{dt}</span>)}
                </div>
              </div>
            )}
            {!dd.doi_tuong_phu_hop?.length && !dd.doi_tuong_han_che?.length && (
              <span className="text-muted">Chưa có dữ liệu.</span>
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* ── Sản phẩm liên quan ── */}
      {lienQuan.length > 0 && (
        <section className="section-block">
          <div className="section-block__header">
            <div>
              <h2>Sản phẩm liên quan</h2>
              <p className="text-muted mb-0">Có thể bạn cũng sẽ thích những sản phẩm này</p>
            </div>
            <Link to="/san-pham" className="section-block__link">Xem tất cả</Link>
          </div>
          <div className="product-grid">
            {lienQuan.map(sp => <ProductCard key={sp._id} sanPham={sp} />)}
          </div>
        </section>
      )}

      {/* ── Đánh giá ── */}
      <section className="section-block">
        <div className="section-block__header">
          <h2>Đánh giá từ khách hàng</h2>
          {sanPham.diem_TB > 0 && (
            <span className="pd-info__rating"><BiStar /> {sanPham.diem_TB.toFixed(1)} ({sanPham.so_danh_gia} đánh giá)</span>
          )}
        </div>

        {danhGia.length === 0 ? (
          <p className="text-muted">Chưa có đánh giá nào cho sản phẩm này.</p>
        ) : (
          <>
            <div className="review-grid">
              {(xemTatCaDanhGia ? danhGia : danhGia.slice(0, 3)).map(dg => {
                const laCuaToi = String(dg.ma_ND?._id) === String(userInfo?._id)
                return (
                  <div key={dg._id} className={'review-card' + (laCuaToi ? ' review-card--mine' : '')}>
                    {laCuaToi && <span className="review-card__mine-badge">Đánh giá của bạn</span>}
                    <div className="review-card__head">
                      <span className="review-card__avatar">
                        {dg.ma_ND?.anh_dai_dien && !anhDanhGiaLoi.has(dg._id) ? (
                          <img
                            src={dg.ma_ND.anh_dai_dien}
                            alt={dg.ma_ND?.ho_ten || 'Khách hàng'}
                            onError={() => setAnhDanhGiaLoi(prev => new Set(prev).add(dg._id))}
                          />
                        ) : (
                          (dg.ma_ND?.ho_ten || 'K').charAt(0).toUpperCase()
                        )}
                      </span>
                      <div>
                        <div className="review-card__name">{dg.ma_ND?.ho_ten || 'Khách hàng'}</div>
                        <div className="review-card__stars">
                          {Array.from({ length: 5 }, (_, i) => (
                            <BiStar key={i} color={i < dg.diem ? '#f57f17' : '#e0e0e0'} />
                          ))}
                        </div>
                      </div>
                    </div>
                    {dg.binh_luan && <p className="review-card__text">"{dg.binh_luan}"</p>}
                    <div className="review-card__date">
                      {new Date(dg.ngay_tao).toLocaleDateString('vi-VN')}
                    </div>
                    {laCuaToi && (
                      <button type="button" className="review-card__delete-btn" onClick={() => setShowXacNhanXoaDG(true)}>
                        Xóa đánh giá
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {danhGia.length > 3 && (
              <div className="text-center mt-3">
                <button className="section-block__link" style={{ background: 'none', border: 'none' }} onClick={() => setXemTatCaDanhGia(v => !v)}>
                  {xemTatCaDanhGia ? 'Thu gọn' : `Xem tất cả ${danhGia.length} đánh giá`}
                </button>
              </div>
            )}
          </>
        )}

        <div className="mt-4">
          {!isAuthenticated && (
            <div className="text-center">
              <button className="hero-section__btn-outline" onClick={() => navigate('/dang-nhap')}>
                Đăng nhập để xem đánh giá của bạn
              </button>
            </div>
          )}

          {isAuthenticated && danhGiaCuaToi && (
            <p className="review-eligibility-note">
              Bạn đã đánh giá sản phẩm này rồi.
            </p>
          )}

          {isAuthenticated && !danhGiaCuaToi && (
            <p className="review-eligibility-note">
              Mua và nhận hàng thành công sản phẩm này, sau đó vào{' '}
              <Link to="/don-hang">Đơn hàng của tôi</Link> để viết đánh giá kèm hình ảnh nhé.
            </p>
          )}
        </div>
      </section>

      <ConfirmModal
        show={showXacNhanXoaDG}
        onHide={() => setShowXacNhanXoaDG(false)}
        onConfirm={xoaDanhGiaCuaMinh}
        loading={dangXoaDanhGia}
        title="Xóa đánh giá"
        message="Bạn có chắc muốn xóa đánh giá của mình cho sản phẩm này?"
        confirmLabel="Xóa"
      />
    </div>
  )
}

export default ProductDetail