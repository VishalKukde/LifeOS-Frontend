'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/empty-state';
import { ApiError } from '@/lib/api';
import { adminApi } from './admin.api';
import { PageTitle, Skeleton } from './admin-ui';

export function SettingsView() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ['admin', 'settings'], queryFn: adminApi.settings });
  const m = useMutation({
    mutationFn: (signupEnabled: boolean) => adminApi.updateSettings({ signupEnabled }),
    onSuccess: () => {
      toast.success('Settings saved.');
      void qc.invalidateQueries({ queryKey: ['admin', 'settings'] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : 'Could not save.'),
  });

  return (
    <div className="space-y-5">
      <PageTitle title="Platform settings" />
      {query.isLoading && <Skeleton />}
      {query.error && <ErrorState message="Could not load settings." onRetry={() => void query.refetch()} />}
      {query.data && (
        <label className="flex max-w-xl items-start gap-3 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
          <input type="checkbox" className="mt-1 size-4" checked={query.data.signupEnabled} disabled={m.isPending} onChange={(e) => m.mutate(e.target.checked)} />
          <span>
            <span className="block font-medium">Allow new sign-ups</span>
            <span className="block text-sm text-neutral-500 dark:text-neutral-400">When off, the server refuses sign-ups. Existing users can still log in.</span>
          </span>
        </label>
      )}
    </div>
  );
}
