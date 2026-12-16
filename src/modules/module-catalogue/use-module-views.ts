'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/providers/auth-provider';
import { modulesApi, type UserModuleView } from './modules.api';

/**
 * Catalogue modules, each with the signed-in user's access state (null for visitors).
 * Display only: the backend enforces access on every module API request.
 */
export function useModuleViews() {
  const { user, isLoading: authLoading } = useAuth();

  const catalogue = useQuery({ queryKey: ['modules'], queryFn: modulesApi.list });
  const mine = useQuery({
    queryKey: ['me', 'modules', user?.id],
    queryFn: modulesApi.mine,
    enabled: Boolean(user),
  });

  const loading = authLoading || catalogue.isLoading || (Boolean(user) && mine.isLoading);
  const error = catalogue.error ?? mine.error;

  let views: UserModuleView[] = [];
  if (user && mine.data) views = mine.data;
  else if (!user && catalogue.data) views = catalogue.data.map((module) => ({ module, access: null }));

  return {
    views,
    loading,
    error,
    refetch: () => {
      void catalogue.refetch();
      if (user) void mine.refetch();
    },
  };
}
