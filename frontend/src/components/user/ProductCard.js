import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BiCart, BiStar, BiHeart, BiSolidHeart } from 'react-icons/bi'

import useAuthStore from '../../store/authStore'
import useCartStore from '../../store/cartStore'
import useYeuThichStore from '../../store/yeuThichStore'
import { themGioHangAPI, layGioHangAPI } from '../../services/api'
import { yeuThichService } from '../../services/yeuThichService'

const anhDau = (sp) => {
  if (!sp.hinh_anh?.length) return null
  const a = sp.hinh_anh[0]
  return typeof a === 'string' ? a : a?.url
}

const ProductCard = ({ sanPham, onBoYeuThich }) => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { setCart } = useCartStore()
  const { daYeuThich, toggleLocal } = useYeuThichStore()
  const [dangXuLyYeuThich, setDangXuLyYeuThich] = useState(false)

  const anh = anhDau(sanPham)
  const giaGoc = sanPham.gia_goc || 0
  const coGiam = giaGoc > sanPham.gia
  const yeuThich = daYeuThich(sanPham._id)
  const badge = sanPham.so_luong_ton === 0
    ? { label: 'Hết hàng', className: 'shop-badge shop-badge--gray' }
    : coGiam
      ? { label: `-${sanPham.phan_tram_giam || Math.round((1 - sanPham.gia / giaGoc) * 100)}%`, className: 'shop-badge shop-badge--danger' }
      : sanPham.noi_bat
        ? { label: 'Hot', className: 'shop-badge shop-badge--hot' }
        : null

  const themVaoGio = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để mua hàng')
      navigate('/dang-nhap')
      return
    }
    try {
      await themGioHangAPI({ ma_SP: sanPham._id, so_luong: 1 })
      const res = await layGioHangAPI()
      setCart(res.data?.data || {})
      toast.success('Đã thêm vào giỏ hàng')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Không thể thêm vào giỏ hàng')
    }
  }

  const toggleYeuThich = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để lưu sản phẩm yêu thích')
      navigate('/dang-nhap')
      return
    }
    if (dangXuLyYeuThich) return

    const dangBatDau = yeuThich
    setDangXuLyYeuThich(true)
    toggleLocal(sanPham._id, !dangBatDau) 

    try {
      await yeuThichService.toggle(sanPham._id)
      if (dangBatDau) {
        toast.success('Đã bỏ yêu thích')
        onBoYeuThich?.(sanPham._id) 
      } else {
        toast.success('Đã thêm vào yêu thích')
      }
    } catch (err) {
      toggleLocal(sanPham._id, dangBatDau)
      toast.error(err?.response?.data?.message || 'Không thể cập nhật yêu thích')
    } finally {
      setDangXuLyYeuThich(false)
    }
  }

  return (
    <Link to={`/san-pham/${sanPham.slug}`} className="product-card">
      <div className="product-card__img-wrap">
        {badge && <span className={badge.className}>{badge.label}</span>}
        <button
          type="button"
          className={'product-card__heart-btn' + (yeuThich ? ' product-card__heart-btn--active' : '')}
          onClick={toggleYeuThich}
          aria-label={yeuThich ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
        >
          {yeuThich ? <BiSolidHeart /> : <BiHeart />}
        </button>
        {anh
          ? <img src={anh} alt={sanPham.ten_SP} />
          : <div className="product-card__img-placeholder" />}
      </div>
      <div className="product-card__body">
        <div className={'product-card__rating' + (sanPham.diem_TB > 0 ? '' : ' product-card__rating--empty')}>
          <BiStar /> {(sanPham.diem_TB || 0).toFixed(1)}
          <span className="text-muted"> ({sanPham.so_danh_gia || 0} Đánh giá)</span>
        </div>
        <div className="product-card__name">{sanPham.ten_SP}</div>
        <div className="product-card__price-row">
          <div>
            <span className="product-card__price">{Number(sanPham.gia).toLocaleString('vi-VN')}₫</span>
            {coGiam && (
              <span className="product-card__price-old">{Number(giaGoc).toLocaleString('vi-VN')}₫</span>
            )}
          </div>
          <button className="product-card__cart-btn" onClick={themVaoGio} aria-label="Thêm vào giỏ">
            <BiCart />
          </button>
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
