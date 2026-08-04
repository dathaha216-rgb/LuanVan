import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BiCart, BiBot, BiShieldQuarter, BiRightArrowAlt } from 'react-icons/bi'

import ProductSlider from '../../components/user/ProductSlider'
import { danhMucService } from '../../services/danhMucService'
import { productService } from '../../services/productService'

const HomePage = () => {
  const [danhMuc, setDanhMuc] = useState([])
  const [sanPhamNoiBat, setSanPhamNoiBat] = useState([])
  const [dangTai, setDangTai] = useState(true)

  useEffect(() => {
    Promise.all([
      danhMucService.layPublic().catch(() => ({ data: { data: [] } })),
      productService.noiBat().catch(() => ({ data: { data: [] } })),
    ]).then(([resDM, resSP]) => {
      setDanhMuc((resDM.data?.data || []).slice(0, 4))
      setSanPhamNoiBat(resSP.data?.data || [])
    }).finally(() => setDangTai(false))
  }, [])

  return (
    <div className="home-page">
      {/* ── Hero ── */}
      <section className="hero-section">
        <div className="hero-section__inner">
          <div className="hero-section__text">
            <span className="hero-section__badge">Farm-to-Table Freshness</span>
            <h1>Trái cây tươi sạch,<br />giao tận tay bạn</h1>
            <p>
              Khám phá nguồn trái cây tươi cao cấp, được tuyển chọn kỹ lưỡng từ các
              nông trại uy tín nhất Việt Nam. Đảm bảo chất lượng 100%.
            </p>
            <div className="hero-section__actions">
              <Link to="/san-pham" className="btn-fruit-primary">
                <BiCart /> Mua ngay
              </Link>
              <Link to="/tu-van-ai" className="hero-section__btn-outline">
                <BiBot /> Tư vấn AI
              </Link>
            </div>
          </div>
          <div className="hero-section__img-wrap">
            <img
              src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=80"
              alt="Trái cây tươi"
            />
            <div className="hero-section__floating-badge">
              <BiShieldQuarter /> 100% Rau củ chuẩn hữu cơ
            </div>
          </div>
        </div>
      </section>

      {/* ── Danh mục ── */}
      <section className="section-block">
        <div className="section-block__header">
          <h2>Khám phá Danh mục</h2>
        </div>

        {!dangTai && danhMuc.length === 0 ? (
          <p className="text-muted">Chưa có danh mục nào.</p>
        ) : (
          <div className="category-grid">
            {danhMuc.map((dm, i) => (
              <Link
                key={dm._id}
                to={`/san-pham?ma_DM=${dm._id}`}
                className={'category-card' + (i === 0 ? ' category-card--wide' : '')}
              >
                {dm.hinh_anh
                  ? <img src={dm.hinh_anh} alt={dm.ten_DM} />
                  : <div className="category-card__placeholder" />}
                <div className="category-card__overlay">
                  <div className="category-card__title">{dm.ten_DM}</div>
                  {dm.mo_ta && <div className="category-card__desc">{dm.mo_ta}</div>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ── Sản phẩm nổi bật ── */}
      <section className="section-block">
        <div className="section-block__header">
          <div>
            <h2>Sản phẩm Nổi bật</h2>
            <p className="text-muted mb-0">Được lựa chọn nhiều nhất tuần qua</p>
          </div>
          <Link to="/san-pham" className="section-block__link">
            Xem tất cả <BiRightArrowAlt />
          </Link>
        </div>

        {!dangTai && sanPhamNoiBat.length === 0 ? (
          <p className="text-muted">Chưa có sản phẩm nổi bật.</p>
        ) : (
          <ProductSlider sanPhamList={sanPhamNoiBat} />
        )}
      </section>
    </div>
  )
}

export default HomePage