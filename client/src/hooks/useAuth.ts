import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/store/authStore';

export function useLogin() {
  const { setAuth } = useAuthStore();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authApi.login(email, password),
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken);
      qc.clear();
    },
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, email, password }: { name: string; email: string; password: string }) =>
      authApi.register(name, email, password),
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken);
      qc.clear();
    },
  });
}

export function useLogout() {
  const { clearAuth } = useAuthStore();
  const navigate      = useNavigate();
  const qc            = useQueryClient();
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      clearAuth();
      qc.clear();
      navigate('/login');
    },
  });
}
