import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BiBot, BiSend, BiPlus, BiTrash, BiUser, BiCart } from 'react-icons/bi'

import useAuthStore from '../../store/authStore'
import { aiService } from '../../services/aiService'
import AIRichText from '../../components/ai/AIRichText'

const GOI_Y_NHANH = [
  'Tôi muốn giảm cân, nên ăn trái cây gì?',
  'Trái cây nào tốt cho người tiểu đường?',
  'Gợi ý trái cây bổ sung vitamin C',
  'Trái cây nào phù hợp cho bà bầu?',
]

const anhDauSP = (sp) => {
  if (!sp?.hinh_anh?.length) return null
  const a = sp.hinh_anh[0]
  return typeof a === 'string' ? a : a?.url
}

const AIAdvisor = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  const [lichSuList, setLichSuList] = useState([])
  const [dangTaiLichSu, setDangTaiLichSu] = useState(true)
  // Mảng các lượt hỏi-đáp đang hiển thị trong khung chat hiện tại
  const [phienHienTai, setPhienHienTai] = useState([])
  // Mã phiên (ma_phien) của CUỘC TRÒ CHUYỆN đang mở, gộp nhiều lượt hỏi-đáp
  // lại với nhau. null = chưa có, backend sẽ tự sinh ở lượt hỏi đầu tiên.
  const [maPhienHienTai, setMaPhienHienTai] = useState(null)
  const [dangTaiPhien, setDangTaiPhien] = useState(false)
  const [cauHoi, setCauHoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const khungChatRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated) { setDangTaiLichSu(false); return }
    taiLichSu()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  useEffect(() => {
    khungChatRef.current?.scrollTo({ top: khungChatRef.current.scrollHeight, behavior: 'smooth' })
  }, [phienHienTai, dangGui])

  const taiLichSu = async () => {
    setDangTaiLichSu(true)
    try {
      const res = await aiService.layLichSu()
      setLichSuList(res.data?.data || [])
    } catch {
      // im lặng - không chặn trải nghiệm chat chính nếu tải lịch sử lỗi
    } finally {
      setDangTaiLichSu(false)
    }
  }

  const cuocTroChuyenMoi = () => {
    setMaPhienHienTai(null)
    setPhienHienTai([])
  }

  // Bấm vào 1 cuộc trò chuyện trong sidebar -> tải TOÀN BỘ các lượt hỏi-đáp
  // cùng ma_phien để hiển thị lại đầy đủ khung chat.
  const chonLichSu = async (ls) => {
    if (dangTaiPhien) return
    setMaPhienHienTai(ls.ma_phien)
    setPhienHienTai([])
    setDangTaiPhien(true)
    try {
      const res = await aiService.layChiTietPhien(ls.ma_phien)
      const cacLuot = (res.data?.data || []).map(luot => ({
        cau_hoi: luot.cau_hoi,
        tra_loi: luot.tra_loi,
        san_pham_goi_y: luot.sp_goi_y || [],
      }))
      setPhienHienTai(cacLuot)
    } catch {
      toast.error('Không tải được cuộc trò chuyện này')
      setMaPhienHienTai(null)
    } finally {
      setDangTaiPhien(false)
    }
  }

  const xoaLichSu = async (e, maPhien) => {
    e.stopPropagation()
    try {
      await aiService.xoaPhien(maPhien)
      setLichSuList(prev => prev.filter(ls => ls.ma_phien !== maPhien))
      if (maPhienHienTai === maPhien) cuocTroChuyenMoi()
      toast.success('Đã xóa cuộc trò chuyện')
    } catch {
      toast.error('Xóa thất bại, vui lòng thử lại')
    }
  }

  const guiCauHoi = async (e, cauHoiGoiY) => {
    e?.preventDefault?.()
    const noiDung = (cauHoiGoiY || cauHoi).trim()
    if (!noiDung || dangGui) return

    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để sử dụng tư vấn AI')
      navigate('/dang-nhap')
      return
    }

    setCauHoi('')
    setDangGui(true)
    // Hiện câu hỏi ngay lập tức, để trống câu trả lời trong lúc chờ AI phản hồi
    setPhienHienTai(prev => [...prev, { cau_hoi: noiDung, tra_loi: null, san_pham_goi_y: [] }])

    try {
      // Gửi kèm ma_phien của cuộc trò chuyện đang mở (nếu có) để lượt hỏi mới
      // được gộp vào cùng 1 cuộc trò chuyện thay vì tạo cuộc trò chuyện mới.
      // Không cần tự gửi kèm lịch sử hội thoại nữa - backend tự truy vấn từ
      // database theo ma_phien để làm ngữ cảnh, đảm bảo đúng kể cả sau khi
      // load lại trang hoặc mở lại 1 cuộc trò chuyện cũ.
      const res = await aiService.tuVan({
        cau_hoi: noiDung,
        ma_phien: maPhienHienTai || undefined,
      })
      const { tra_loi, san_pham_goi_y, ma_phien } = res.data?.data || {}
      setPhienHienTai(prev => {
        const next = [...prev]
        next[next.length - 1] = { cau_hoi: noiDung, tra_loi, san_pham_goi_y: san_pham_goi_y || [] }
        return next
      })
      setMaPhienHienTai(ma_phien || null)
      taiLichSu()
    } catch (err) {
      setPhienHienTai(prev => prev.slice(0, -1))
      toast.error(err?.response?.data?.message || 'AI đang tạm thời quá tải, vui lòng thử lại sau')
      setCauHoi(noiDung)
    } finally {
      setDangGui(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-5 text-center">
        <BiBot size={48} color="var(--color-primary)" />
        <h4 className="mt-3 mb-2">Đăng nhập để trò chuyện với AI tư vấn dinh dưỡng</h4>
        <p className="text-muted mb-4">
          AI sẽ gợi ý trái cây phù hợp dựa trên hồ sơ sức khỏe và nhu cầu của bạn.
        </p>
        <Link to="/dang-nhap" className="btn-fruit-primary">Đăng nhập ngay</Link>
      </div>
    )
  }

  return (
    <div className="ai-page">
      {/* ── Sidebar lịch sử ── */}
      <aside className="ai-sidebar">
        <button type="button" className="ai-sidebar__new-btn" onClick={cuocTroChuyenMoi}>
          <BiPlus /> Cuộc trò chuyện mới
        </button>

        <div className="ai-sidebar__list">
          {dangTaiLichSu && (
            <div className="text-muted text-center py-3" style={{ fontSize: 13 }}>Đang tải...</div>
          )}
          {!dangTaiLichSu && lichSuList.length === 0 && (
            <div className="text-muted text-center py-3" style={{ fontSize: 13 }}>
              Chưa có lịch sử tư vấn nào.
            </div>
          )}
          {lichSuList.map(ls => (
            <div
              key={ls.ma_phien}
              className={'ai-sidebar__item' + (maPhienHienTai === ls.ma_phien ? ' ai-sidebar__item--active' : '')}
              onClick={() => chonLichSu(ls)}
            >
              <span className="ai-sidebar__item-text">
                {ls.tieu_de}
                {ls.so_luot > 1 && <span className="ai-sidebar__item-count"> · {ls.so_luot} lượt hỏi</span>}
              </span>
              <button
                type="button" className="ai-sidebar__item-del"
                onClick={(e) => xoaLichSu(e, ls.ma_phien)} aria-label="Xóa cuộc trò chuyện"
              >
                <BiTrash />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Khung chat ── */}
      <div className="ai-chat">
        <div className="ai-chat__header">
          <span className="ai-chat__header-icon"><BiBot /></span>
          <div>
            <div className="ai-chat__header-title">Trợ lý dinh dưỡng AI</div>
            <div className="ai-chat__header-sub">Hỏi bất cứ điều gì về trái cây và sức khỏe của bạn</div>
          </div>
        </div>

        <div className="ai-chat__body" ref={khungChatRef}>
          {dangTaiPhien && (
            <div className="ai-chat__welcome">
              <span className="ai-chat__welcome-icon"><BiBot /></span>
              <p className="text-muted">Đang tải cuộc trò chuyện...</p>
            </div>
          )}

          {!dangTaiPhien && phienHienTai.length === 0 && (
            <div className="ai-chat__welcome">
              <span className="ai-chat__welcome-icon"><BiBot /></span>
              <h5>Xin chào! Tôi có thể giúp gì cho bạn?</h5>
              <p className="text-muted">Chọn 1 gợi ý bên dưới hoặc đặt câu hỏi của riêng bạn.</p>
              <div className="ai-chat__suggestions">
                {GOI_Y_NHANH.map((g, i) => (
                  <button type="button" key={i} onClick={(e) => guiCauHoi(e, g)}>{g}</button>
                ))}
              </div>
            </div>
          )}

          {phienHienTai.map((luot, i) => (
            <div key={i} className="ai-chat__turn">
              <div className="ai-chat__bubble ai-chat__bubble--user">
                <span className="ai-chat__avatar ai-chat__avatar--user"><BiUser /></span>
                <div className="ai-chat__bubble-text">{luot.cau_hoi}</div>
              </div>

              <div className="ai-chat__bubble ai-chat__bubble--ai">
                <span className="ai-chat__avatar ai-chat__avatar--ai"><BiBot /></span>
                {luot.tra_loi === null ? (
                  <div className="ai-chat__bubble-text ai-chat__typing">
                    <span></span><span></span><span></span>
                  </div>
                ) : (
                  <div>
                    <div className="ai-chat__bubble-text">
                      <AIRichText text={luot.tra_loi} />
                    </div>
                    {luot.san_pham_goi_y?.length > 0 && (
                      <div className="ai-chat__suggest-products">
                        {luot.san_pham_goi_y.map(sp => (
                          <Link key={sp._id} to={`/san-pham/${sp.slug}`} className="ai-chat__suggest-card">
                            {anhDauSP(sp)
                              ? <img src={anhDauSP(sp)} alt={sp.ten_SP} />
                              : <div className="ai-chat__suggest-card-placeholder"><BiCart /></div>}
                            <div>
                              <div className="ai-chat__suggest-card-name">{sp.ten_SP}</div>
                              <div className="ai-chat__suggest-card-price">
                                {Number(sp.gia).toLocaleString('vi-VN')}₫/{sp.don_vi}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <form className="ai-chat__composer" onSubmit={guiCauHoi}>
          <input
            type="text"
            placeholder="Nhập câu hỏi về dinh dưỡng, sức khỏe..."
            value={cauHoi}
            onChange={(e) => setCauHoi(e.target.value)}
            disabled={dangGui}
          />
          <button type="submit" disabled={dangGui || !cauHoi.trim()} aria-label="Gửi">
            <BiSend />
          </button>
        </form>
      </div>
    </div>
  )
}

export default AIAdvisor