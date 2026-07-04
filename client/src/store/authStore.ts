import { create } from 'zustand';
import type { User } from '@/types';

interface AuthState {
  user:        User | null;
  accessToken: string | null;
  setAuth:     (user: User, token: string) => void;
  clearAuth:   () => void;
  getToken:    () => string | null;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user:        null,
  accessToken: null,
  setAuth:  (user, accessToken) => set({ user, accessToken }),
  clearAuth: () => set({ user: null, accessToken: null }),
  getToken:  () => get().accessToken,
}));
