import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserState {
  token: string | null;
  userInfo: any | null;
  setLoginInfo: (token: string, userInfo: any) => void;
  setUserInfo: (userInfo: any) => void; 
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      token: null,
      userInfo: null,
      
      // ✅ 登录：同时设置 token 和完整的用户信息
      setLoginInfo: (token, userInfo) => set({ token, userInfo }),
      
      // ⭐ 升级版更新资料：采用解构合并，防止更新局部资料时丢失 id
      setUserInfo: (newInfo) => set((state) => ({ 
        userInfo: { ...state.userInfo, ...newInfo } 
      })),
      
      // ✅ 退出：彻底清空所有状态
      logout: () => set({ token: null, userInfo: null }), 
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);