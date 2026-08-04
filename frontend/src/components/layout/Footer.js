import { Link } from 'react-router-dom'
import { BiLeaf } from 'react-icons/bi'
import { FaFacebookF, FaInstagram, FaTiktok } from 'react-icons/fa'

const Footer = () => {
  return (
    <footer className="shop-footer">
      <div className="shop-footer__inner">
        <div className="shop-footer__col shop-footer__col--brand">
          <div className="shop-header__brand mb-2">
            <span className="shop-header__brand-icon"><BiLeaf /></span>
            <span className="shop-header__brand-name">FruitShop</span>
          </div>
          <p className="shop-footer__desc">
            Mang thiên nhiên tươi sạch đến tận bàn ăn của bạn với công nghệ chọn
            lọc trái cây thông minh cùng AI tư vấn dinh dưỡng.
          </p>
          <div className="shop-footer__socials">
            <a href="#" aria-label="Facebook"><FaFacebookF /></a>
            <a href="#" aria-label="Instagram"><FaInstagram /></a>
            <a href="#" aria-label="TikTok"><FaTiktok /></a>
          </div>
        </div>

        <div className="shop-footer__col">
          <h6>Khám phá</h6>
          <Link to="/san-pham">Sản phẩm</Link>
          <Link to="/danh-muc">Danh mục</Link>
          <Link to="/tu-van-ai">Tư vấn AI</Link>
          <Link to="/khuyen-mai">Khuyến mãi</Link>
        </div>

        <div className="shop-footer__col">
          <h6>Hỗ trợ</h6>
          <Link to="/huong-dan-mua-hang">Hướng dẫn mua hàng</Link>
          <Link to="/chinh-sach-bao-hanh">Chính sách bảo hành</Link>
          <Link to="/dieu-khoan-dich-vu">Điều khoản dịch vụ</Link>
          <Link to="/lien-he">Liên hệ</Link>
        </div>

        <div className="shop-footer__col">
          <h6>Đăng ký nhận tin</h6>
          <p className="shop-footer__desc">
            Nhận ưu đãi 10% cho đơn hàng đầu tiên của bạn.
          </p>
          <form className="shop-footer__newsletter" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Email của bạn" required />
            <button type="submit">Đăng ký</button>
          </form>
        </div>
      </div>

      <div className="shop-footer__bottom">
        © {new Date().getFullYear()} FruitShop — Trái cây sạch, đảm bảo chất lượng.
      </div>
    </footer>
  )
}

export default Footer