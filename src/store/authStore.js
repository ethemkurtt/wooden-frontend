import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/axios';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      _hasHydrated: false,
      
      setHasHydrated: (state) => {
        set({ _hasHydrated: state });
      },

      // Giriş
      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          localStorage.setItem('token', data.token);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isLoading: false
          });
          return { success: true };
        } catch (error) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Giriş başarısız'
          });
          return { success: false, message: error.response?.data?.message };
        }
      },

      // Kayıt
      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/register', { name, email, password });
          localStorage.setItem('token', data.token);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isLoading: false
          });
          return { success: true };
        } catch (error) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Kayıt başarısız'
          });
          return { success: false, message: error.response?.data?.message };
        }
      },

      // Çıkış
      logout: () => {
        localStorage.removeItem('token');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null
        });
      },

      // Kullanıcı bilgilerini getir
      fetchUser: async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
          const { data } = await api.get('/auth/me');
          set({
            user: data.user,
            isAuthenticated: true
          });
        } catch (error) {
          localStorage.removeItem('token');
          set({
            user: null,
            token: null,
            isAuthenticated: false
          });
        }
      },

      // Profil güncelle
      updateProfile: async (userData) => {
        set({ isLoading: true });
        try {
          const { data } = await api.put('/auth/profile', userData);
          set({ user: data.user, isLoading: false });
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          return { success: false, message: error.response?.data?.message };
        }
      },

      // Favorilere ekle/çıkar
      toggleFavorite: async (productId) => {
        try {
          const { data } = await api.post(`/auth/favorites/${productId}`);
          set((state) => ({
            user: { ...state.user, favorites: data.favorites }
          }));
          return { success: true };
        } catch (error) {
          return { success: false };
        }
      },

      // Hata temizle
      clearError: () => set({ error: null })
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);

export default useAuthStore;
export { useAuthStore };
