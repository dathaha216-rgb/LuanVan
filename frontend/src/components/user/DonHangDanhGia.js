import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { BiSolidStar, BiCamera, BiX, BiCheckCircle } from 'react-icons/bi'
import { danhGiaService } from '../../services/danhGiaService'

const MO_TA_SAO = { 1: 'Tệ', 2: 'Không hài lòng', 3: 'Bình thường', 4: 'Hài lòng', 5: 'Tuyệt vời' }
const SO_ANH_TOI_DA = 5

// Hiển thị 5 sao, cho phép chọn (interactive) hoặc chỉ đọc (readonly)
const ChonSao = ({ diem, onChange, readonly, size = 26 }) => {
  const [hover, setHover] = useState(0)
  return (
    <div className="dg-stars" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((sao) => (
        <BiSolidStar
          key={sao}
          size={size}
          className={sao <= (hover || diem) ? 'dg-star dg-star--active' : 'dg-star'}
          onMouseEnter={() => !readonly && setHover(sao)}
          onClick={() => !readonly && onChange?.(sao)}
          style={{ cursor: readonly ? 'default' : 'pointer' }}
        />
      ))}
    </div>
  )
}

/**
 * Khối đánh giá cho 1 sản phẩm trong đơn hàng đã giao.
 * props:
 *  - ct: chi tiết sản phẩm trong đơn { ma_SP, ten_SP, hinh_anh }
 *  - maDH: mã đơn hàng
 *  - danhGiaCu: đánh giá đã có sẵn (nếu đã đánh giá rồi) hoặc null
 *  - onDaGui: callback(danhGiaMoi) sau khi gửi thành công
 */
const DonHangDanhGia = ({ ct, maDH, danhGiaCu, onDaGui }) => {
  const [mo, setMo] = useState(false)
  const [diem, setDiem] = useState(5)
  const [diemDichVu, setDiemDichVu] = useState(5)
  const [diemGiaoHang, setDiemGiaoHang] = useState(5)
  const [binhLuan, setBinhLuan] = useState('')
  const [anh, setAnh] = useState([]) // { file, preview }
  const [dangGui, setDangGui] = useState(false)
  const fileRef = useRef(null)

  const chonAnh = (e) => {
    const chon = Array.from(e.target.files || [])
    if (!chon.length) return
    setAnh((prev) => {
      const gop = [...prev, ...chon.map((file) => ({ file, preview: URL.createObjectURL(file) }))]
      return gop.slice(0, SO_ANH_TOI_DA)
    })
    e.target.value = ''
  }

  const xoaAnh = (i) => setAnh((prev) => prev.filter((_, idx) => idx !== i))

  const guiDanhGia = async () => {
    setDangGui(true)
    try {
      const res = await danhGiaService.them({
        ma_SP: ct.ma_SP,
        ma_DH: maDH,
        diem,
        diem_dich_vu: diemDichVu,
        diem_giao_hang: diemGiaoHang,
        binh_luan: binhLuan,
        anh: anh.map((a) => a.file),
      })
      toast.success('Cảm ơn bạn đã đánh giá sản phẩm!')
      setMo(false)
      onDaGui?.(res.data?.data)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Gửi đánh giá thất bại, vui lòng thử lại')
    } finally {
      setDangGui(false)
    }
  }

  // ── Đã đánh giá rồi: hiển thị lại, không cho sửa ──
  if (danhGiaCu) {
    return (
      <div className="dg-block dg-block--done">
        <div className="dg-block__done-head">
          <BiCheckCircle className="dg-done-icon" />
          <span>Bạn đã đánh giá sản phẩm này</span>
        </div>
        <div className="dg-block__criteria">
          <div className="dg-block__criteria-row">
            <span>Chất lượng sản phẩm</span>
            <ChonSao diem={danhGiaCu.diem} readonly size={14} />
          </div>
          <div className="dg-block__criteria-row">
            <span>Dịch vụ của người bán</span>
            <ChonSao diem={danhGiaCu.diem_dich_vu ?? danhGiaCu.diem} readonly size={14} />
          </div>
          <div className="dg-block__criteria-row">
            <span>Tốc độ giao hàng</span>
            <ChonSao diem={danhGiaCu.diem_giao_hang ?? danhGiaCu.diem} readonly size={14} />
          </div>
        </div>
        {danhGiaCu.binh_luan && <p className="dg-block__comment">{danhGiaCu.binh_luan}</p>}
        {danhGiaCu.hinh_anh?.length > 0 && (
          <div className="dg-block__images">
            {danhGiaCu.hinh_anh.map((h, i) => (
              <img key={i} src={h.url} alt="" />
            ))}
          </div>
        )}
      </div>
    )
  }

  // ── Chưa mở form: chỉ hiện nút ──
  if (!mo) {
    return (
      <button type="button" className="dg-open-btn" onClick={() => setMo(true)}>
        Đánh giá sản phẩm
      </button>
    )
  }

  // ── Form đánh giá ──
  return (
    <div className="dg-block">
      <div className="dg-block__product">
        {ct.hinh_anh && <img src={ct.hinh_anh} alt={ct.ten_SP} />}
        <span>{ct.ten_SP}</span>
      </div>

      <div className="dg-form__criteria">
        <div className="dg-form__criteria-row">
          <span className="dg-form__criteria-label">Chất lượng sản phẩm</span>
          <ChonSao diem={diem} onChange={setDiem} size={22} />
        </div>
        <div className="dg-form__criteria-row">
          <span className="dg-form__criteria-label">Dịch vụ của người bán</span>
          <ChonSao diem={diemDichVu} onChange={setDiemDichVu} size={22} />
        </div>
        <div className="dg-form__criteria-row">
          <span className="dg-form__criteria-label">Tốc độ giao hàng</span>
          <ChonSao diem={diemGiaoHang} onChange={setDiemGiaoHang} size={22} />
        </div>
        <div className="dg-form__label dg-form__label--center">{MO_TA_SAO[diem]}</div>
      </div>

      <textarea
        className="dg-form__textarea"
        rows={3}
        placeholder="Hãy chia sẻ nhận xét của bạn về sản phẩm này nhé..."
        value={binhLuan}
        onChange={(e) => setBinhLuan(e.target.value)}
        maxLength={1000}
      />

      <div className="dg-form__images">
        {anh.map((a, i) => (
          <div key={i} className="dg-form__thumb">
            <img src={a.preview} alt="" />
            <button type="button" onClick={() => xoaAnh(i)}><BiX /></button>
          </div>
        ))}
        {anh.length < SO_ANH_TOI_DA && (
          <button type="button" className="dg-form__add-img" onClick={() => fileRef.current?.click()}>
            <BiCamera size={20} />
            <span>Thêm ảnh</span>
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={chonAnh} />
      </div>

      <div className="dg-form__actions">
        <button type="button" className="dg-form__cancel" onClick={() => setMo(false)} disabled={dangGui}>
          Hủy
        </button>
        <button type="button" className="dg-form__submit" onClick={guiDanhGia} disabled={dangGui}>
          {dangGui ? 'Đang gửi...' : 'Gửi đánh giá'}
        </button>
      </div>
    </div>
  )
}

export default DonHangDanhGia
