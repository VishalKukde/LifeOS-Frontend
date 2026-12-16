'use client';

import { createContext, useCallback, useContext, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { authApi, type AuthUser } from '@/modules/auth/auth.api';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: (options?: { everywhere?: boolean }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
export const ME_KEY = ['auth', 'me'] as const;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return await authApi.me();
      } catch (err) {
        // Not signed in is a normal state, not an error.
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) return null;
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  const setUser = useCallback(
    (user: AuthUser | null) => queryClient.setQueryData(ME_KEY, user),
    [queryClient],
  );

  const logout = useCallback(
    async ({ everywhere = false }: { everywhere?: boolean } = {}) => {
      try {
        await (everywhere ? authApi.logoutAll() : authApi.logout());
      } finally {
        // Clear every cached query so no private data survives into the next session.
        queryClient.clear();
        queryClient.setQueryData(ME_KEY, null);
        router.replace('/login');
      }
    },
    [queryClient, router],
  );

  const value = useMemo(
    () => ({ user: data ?? null, isLoading, setUser, logout }),
    [data, isLoading, setUser, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
