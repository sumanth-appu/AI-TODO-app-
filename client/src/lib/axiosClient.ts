import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

export const axiosClient = axios.create({
  baseURL:         '/api',
  withCredentials: true,
});

// Attach Bearer token on every request
axiosClient.interceptors.request.use(config => {
  const token = useAuthStore.getState().getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, try refreshing once then retry original request
let refreshing: Promise<string> | null = null;

axiosClient.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config as typeof error.config & { _retry?: boolean };
    // FIX-004: Only attempt token refresh when a session actually exists.
    // Without this guard the interceptor fires on wrong-password 401s and
    // session-restore 401s, both of which expect the 401 to propagate to
    // their own error handlers (mutation.onError / App.tsx catch block).
    const isAuthenticated = useAuthStore.getState().user !== null;
    if (error.response?.status === 401 && !original._retry && isAuthenticated) {
      original._retry = true;
      try {
        if (!refreshing) {
          refreshing = axios
            .post<{ data: { accessToken: string } }>('/api/auth/refresh', {}, { withCredentials: true })
            .then(r => {
              const token = r.data.data.accessToken;
              // FIX-003: Guard against null user before updating the store.
              // The token is still returned for the header retry even when
              // setAuth is skipped — the retry does not depend on store state.
              const currentUser = useAuthStore.getState().user;
              if (currentUser) useAuthStore.getState().setAuth(currentUser, token);
              return token;
            })
            .finally(() => { refreshing = null; });
        }
        const newToken = await refreshing;
        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${newToken}`;
        return axiosClient(original);
      } catch {
        useAuthStore.getState().clearAuth();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  },
);
