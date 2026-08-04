import { useEffect, useRef, useState } from 'react'
import { BiChevronLeft, BiChevronRight } from 'react-icons/bi'
import ProductCard from './ProductCard'


const ProductSlider = ({ sanPhamList }) => {
  const trackRef = useRef(null)
  const drag = useRef({ dangKeo: false, xBatDau: 0, scrollBatDau: 0, daDiChuyen: 0 })

  const [coTheQuaTrai, setCoTheQuaTrai] = useState(false)
  const [coTheQuaPhai, setCoTheQuaPhai] = useState(false)

  const capNhatTrangThaiNut = () => {
    const el = trackRef.current
    if (!el) return
    setCoTheQuaTrai(el.scrollLeft > 4)
    setCoTheQuaPhai(el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }

  useEffect(() => {
    capNhatTrangThaiNut()
    const el = trackRef.current
    if (!el) return
    el.addEventListener('scroll', capNhatTrangThaiNut)
    window.addEventListener('resize', capNhatTrangThaiNut)
    return () => {
      el.removeEventListener('scroll', capNhatTrangThaiNut)
      window.removeEventListener('resize', capNhatTrangThaiNut)
    }
  }, [sanPhamList])

  const cuon = (huong) => {
    const el = trackRef.current
    if (!el) return
    const rongThe = el.querySelector('.product-slider__item')?.offsetWidth || 240
    el.scrollBy({ left: huong * (rongThe + 18) * 2, behavior: 'smooth' })
  }


  const onMouseDown = (e) => {
    const el = trackRef.current
    drag.current = { dangKeo: true, xBatDau: e.pageX - el.offsetLeft, scrollBatDau: el.scrollLeft, daDiChuyen: 0 }
    el.classList.add('product-slider__track--dragging')
  }

  const dungKeo = () => {
    drag.current.dangKeo = false
    trackRef.current?.classList.remove('product-slider__track--dragging')
  }

  const onMouseMove = (e) => {
    if (!drag.current.dangKeo) return
    e.preventDefault()
    const el = trackRef.current
    const x = e.pageX - el.offsetLeft
    const doLech = x - drag.current.xBatDau
    drag.current.daDiChuyen = Math.abs(doLech)
    el.scrollLeft = drag.current.scrollBatDau - doLech
  }

  const chanClickSauKhiKeo = (e) => {
    if (drag.current.daDiChuyen > 5) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  if (!sanPhamList?.length) return null

  return (
    <div className="product-slider">
      {coTheQuaTrai && (
        <button type="button" className="product-slider__nav product-slider__nav--left"
          onClick={() => cuon(-1)} aria-label="Sản phẩm trước">
          <BiChevronLeft />
        </button>
      )}

      <div
        className="product-slider__track"
        ref={trackRef}
        onMouseDown={onMouseDown}
        onMouseUp={dungKeo}
        onMouseLeave={dungKeo}
        onMouseMove={onMouseMove}
        onClickCapture={chanClickSauKhiKeo}
      >
        {sanPhamList.map(sp => (
          <div className="product-slider__item" key={sp._id}>
            <ProductCard sanPham={sp} />
          </div>
        ))}
      </div>

      {coTheQuaPhai && (
        <button type="button" className="product-slider__nav product-slider__nav--right"
          onClick={() => cuon(1)} aria-label="Sản phẩm sau">
          <BiChevronRight />
        </button>
      )}
    </div>
  )
}

export default ProductSlider