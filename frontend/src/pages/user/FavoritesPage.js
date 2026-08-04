import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BiHeart, BiRightArrowAlt } from 'react-icons/bi'

import { yeuThichService } from '../../services/yeuThichService'
import useYeuThichStore from '../../store/yeuThichStore'
import ProductCard from '../../components/user/ProductCard'

const FavoritesPage = () => {
  const [danhSach, setDanhSach] = useState([])
  const [dangTai, setDangTai] = useState(true)
  const { setDanhSach: dongBoStoreYeuThich } = useYeuThichStore()

  const taiDanhSach = () => {
    setDangTai(true)
    yeuThichService.layDanhSach()
      .then((res) => {
        const items = res.data?.data || []
        // API trả về mảng bản ghi YeuThich (mỗi bản ghi populate sẵn ma_SP là
        // sản phẩm) - lấy đúng phần sản phẩm ra để dùng chung với ProductCard.
        const sanPhamList = items.map((item) => item.ma_SP).filter(Boolean)
        setDanhSach(sanPhamList)
        dongBoStoreYeuThich(sanPhamList) // đồng bộ lại store để trái tim ở mọi nơi khớp dữ liệu mới nhất
      })
      .catch(() => setDanhSach([]))
      .finally(() => setDangTai(false))
  }

  useEffect(() => {
    taiDanhSach()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Khi bấm trái tim để bỏ yêu thích ngay trên trang này -> xóa khỏi danh
  // sách hiển thị ngay lập tức, không cần tải lại cả trang.
  const xoaKhoiDanhSach = (maSP) => {
    setDanhSach((prev) => prev.filter((sp) => sp._id !== maSP))
  }

  return (
    <div className="container py-4">
      <div className="section-block__header">
        <div>
          <h2>Sản phẩm yêu thích</h2>
          <p className="text-muted mb-0">
            {dangTai ? 'Đang tải...' : `${danhSach.length} sản phẩm bạn đã lưu lại`}
          </p>
        </div>
        <Link to="/san-pham" className="section-block__link">
          Khám phá thêm <BiRightArrowAlt />
        </Link>
      </div>

      {dangTai && (
        <p className="text-muted text-center py-5">Đang tải danh sách yêu thích...</p>
      )}

      {!dangTai && danhSach.length === 0 && (
        <div className="text-center py-5">
          <BiHeart size={48} color="var(--color-primary)" />
          <h5 className="mt-3 mb-2">Bạn chưa có sản phẩm yêu thích nào</h5>
          <p className="text-muted mb-4">
            Bấm biểu tượng trái tim trên sản phẩm bất kỳ để lưu lại đây, dễ dàng xem lại sau.
          </p>
          <Link to="/san-pham" className="btn-fruit-primary">
            Khám phá sản phẩm
          </Link>
        </div>
      )}

      {!dangTai && danhSach.length > 0 && (
        <div className="product-grid">
          {danhSach.map((sp) => (
            <ProductCard key={sp._id} sanPham={sp} onBoYeuThich={xoaKhoiDanhSach} />
          ))}
        </div>
      )}
    </div>
  )
}

export default FavoritesPage
