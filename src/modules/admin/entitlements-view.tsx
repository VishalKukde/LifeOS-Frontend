'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { EmptyState, ErrorState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { ReasonDialog } from '@/components/common/reason-dialog';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { ApiError } from '@/lib/api';
import { adminApi, type AdminEntitlement } from './admin.api';
import { PageTitle, Pill, Row, Rows, Skeleton, dateTime, statusTone } from './admin-ui';

const message = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong.');

export function EntitlementsView() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [revoking, setRevoking] = useState<AdminEntitlement | null>(null);
  const query = useQuery({
    queryKey: ['admin', 'entitlements', page, status],
    queryFn: () => adminApi.entitlements({ page, limit: 20, status }),
    placeholderData: (prev) => prev,
  });
  const revoke = useMutation({
    mutationFn: (reason: string) => adminApi.revoke(revoking!.id, reason),
    onSuccess: () => {
      toast.success('Access revoked.');
      setRevoking(null);
      void qc.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (e) => toast.error(message(e)),
  });

  return (
    <div className="space-y-5">
      <PageTitle title="Module access" subtitle="Every grant and revocation needs a reason and is audited. Grant access from the Users page." />
      <Select aria-label="Filter by status" className="sm:max-w-xs" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
        <option value="">All statuses</option>
        {['active', 'pending', 'expired', 'revoked'].map((s) => <option key={s} value={s}>{s}</option>)}
      </Select>
      {query.isLoading && <Skeleton />}
      {query.error && <ErrorState message={message(query.error)} onRetry={() => void query.refetch()} />}
      {query.data && query.data.entitlements.length === 0 && <EmptyState title="No access records" />}
      {query.data && query.data.entitlements.length > 0 && (
        <>
          <Rows>
            {query.data.entitlements.map((e) => (
              <Row key={e.id}>
                <div className="min-w-0">
                  <p className="truncate font-medium">{e.moduleName ?? e.moduleSlug}</p>
                  <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{e.userEmail ?? 'Unknown user'}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <Pill tone={statusTone(e.effectiveState)}>{e.effectiveState}</Pill>
                    <Pill>{e.source.replace('_', ' ')}</Pill>
                    {e.expiresAt ? `Expires ${dateTime(e.expiresAt)}` : 'No expiry'}
                  </p>
                </div>
                {e.status !== 'revoked' && <Button variant="outline" onClick={() => setRevoking(e)}>Revoke</Button>}
              </Row>
            ))}
          </Rows>
          <Pagination page={page} totalPages={Math.max(1, Math.ceil(query.data.total / query.data.limit))} total={query.data.total} noun="record" onPageChange={setPage} />
        </>
      )}
      {revoking && (
        <ReasonDialog
          open
          title="Revoke access"
          description={`${revoking.userEmail} will lose access to ${revoking.moduleName} immediately.`}
          confirmLabel="Revoke access"
          danger
          loading={revoke.isPending}
          onSubmit={(r) => revoke.mutate(r)}
          onClose={() => setRevoking(null)}
        />
      )}
    </div>
  );
}
