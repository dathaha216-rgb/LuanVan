import { create } from 'zustand'

// Lưu SET các mã sản phẩm đang được yêu thích của người dùng hiện tại, để
// ProductCard ở BẤT KỲ trang nào (trang chủ, danh sách sản phẩm, trang yêu
// thích...) đều biết trái tim nào cần tô đỏ mà không phải gọi API kiểm tra
// riêng cho từng thẻ sản phẩm - cùng cách làm với useCartStore.
const useYeuThichStore = create((set, get) => ({
  danhSachId: new Set(),
  daTaiXong: false,

  setDanhSach: (dsSanPham) => {
    set({ danhSachId: new Set((dsSanPham || []).map((sp) => sp._id)), daTaiXong: true })
  },

  daYeuThich: (maSP) => get().danhSachId.has(maSP),

  // Cập nhật lạc quan (optimistic) ngay khi bấm, không đợi API trả về
  toggleLocal: (maSP, dangYeuThich) => {
    const ds = new Set(get().danhSachId)
    if (dangYeuThich) ds.add(maSP)
    else ds.delete(maSP)
    set({ danhSachId: ds })
  },

  clear: () => set({ danhSachId: new Set(), daTaiXong: false }),
}))

export default useYeuThichStore
