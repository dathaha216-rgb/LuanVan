import { create } from 'zustand'

const useCartStore = create((set, get) => ({
  items: [],
  tongTienTam: 0,
  tongSoLuong: 0,

  setCart: (gioHang) => {
    const items = gioHang.san_pham || []
    set({
      items,
      tongTienTam: gioHang.tong_tien_tam || 0,
      tongSoLuong: items.reduce((acc, i) => acc + i.so_luong, 0),
    })
  },

  clearCart: () => set({ items: [], tongTienTam: 0, tongSoLuong: 0 }),
}))

export default useCartStore
