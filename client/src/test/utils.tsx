/**
 * Shared test utilities for renderHook / render wrappers.
 * Each call creates a fresh QueryClient so tests don't share cache state.
 */
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { MOCK_TOKEN, MOCK_USER } from './mocks/handlers';

export function createWrapper(opts: { authenticated?: boolean } = {}) {
  const { authenticated = true } = opts;

  const qc = new QueryClient({
    defaultOptions: {
      queries:   { staleTime: 0, retry: false, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });

  if (authenticated) {
    useAuthStore.getState().setAuth({ user: MOCK_USER as any, token: MOCK_TOKEN });
  } else {
    useAuthStore.getState().clearAuth();
  }

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/inbox']}>
          {children}
        </MemoryRouter>
      </QueryClientProvider>
    );
  };
}

export function createUnauthWrapper() {
  return createWrapper({ authenticated: false });
}
