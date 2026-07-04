import axios from 'axios';
import { axiosClient } from '@/lib/axiosClient';
import type { AuthResponse, User } from '@/types';

// FIX-002: Plain axios instance with no interceptors.
// The refresh endpoint issues tokens — it must never go through a client
// that retries on 401, because a 401 from the refresh endpoint is terminal
// (no session), not something to recover from automatically.
const rawAxios = axios.create({ withCredentials: true });

export const authApi = {
  register: (name: string, email: string, password: string) =>
    axiosClient.post<{ data: AuthResponse }>('/auth/register', { name, email, password })
      .then(r => r.data.data),

  login: (email: string, password: string) =>
    axiosClient.post<{ data: AuthResponse }>('/auth/login', { email, password })
      .then(r => r.data.data),

  logout: () =>
    axiosClient.post('/auth/logout'),

  refresh: () =>
    rawAxios.post<{ data: { accessToken: string } }>('/api/auth/refresh')
      .then(r => r.data.data.accessToken),

  me: () =>
    axiosClient.get<{ data: { user: User } }>('/auth/me')
      .then(r => r.data.data.user),
};
