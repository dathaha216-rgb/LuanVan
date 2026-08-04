import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(
  persist(
    (set, get) => ({
      userInfo: null,
      isAuthenticated: false,

      login: (userData) => set({
        userInfo: userData,
        isAuthenticated: true,
      }),

      logout: () => set({
        userInfo: null,
        isAuthenticated: false,
      }),

      // Cập nhật 1 phần thông tin user hiện có (vd: sau khi đổi tên/ảnh đại diện)
      // mà không cần đăng nhập lại — giữ nguyên các field khác không bị ghi đè.
      capNhatUser: (patch) => set((state) => ({
        userInfo: { ...state.userInfo, ...patch },
      })),

      isAdmin: () => {
        const { userInfo } = get()
        return userInfo?.vai_tro === 'admin' || userInfo?.vai_tro === 'quan_ly'
      },
    }),
    {
      name: 'userInfo', // key trong localStorage
    }
  )
)

export default useAuthStore
