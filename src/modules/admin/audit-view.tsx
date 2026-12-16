'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api';
import { adminApi } from './admin.api';
import { PageTitle, Pill, Skeleton, dateTime } from './admin-ui';

export function AuditView() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const query = useQuery({
    queryKey: ['admin', 'audit', page, action],
    queryFn: () => adminApi.audit({ page, limit: 25, action }),
    placeholderData: (prev) => prev,
  });

  return (
    <div className="space-y-5">
      <PageTitle title="Audit log" subtitle="Append-only record of sensitive admin actions." />
      <Input
        aria-label="Filter by action"
        className="sm:max-w-xs"
        placeholder="Action, e.g. entitlement.granted"
        value={action}
        onChange={(e) => { setAction(e.target.value.trim()); setPage(1); }}
      />
      {query.isLoading && <Skeleton />}
      {query.error && (
        <ErrorState message={query.error instanceof ApiError ? query.error.message : 'Could not load the audit log.'} onRetry={() => void query.refetch()} />
      )}
      {query.data && query.data.entries.length === 0 && <EmptyState title="No entries" description="Nothing has been recorded for this filter yet." />}
      {query.data && query.data.entries.length > 0 && (
        <>
          <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            {query.data.entries.map((e) => (
              <li key={e.id} className="px-4 py-3 text-sm">
                <p className="flex flex-wrap items-center gap-2">
                  <Pill tone="info">{e.action}</Pill>
                  <span className="break-all text-neutral-500 dark:text-neutral-400">{e.targetType}{e.targetId ? ` · ${e.targetId}` : ''}</span>
                </p>
                <p className="mt-1 break-all">
                  <span className="font-medium">{e.actorEmail}</span>{' '}
                  <span className="text-neutral-500 dark:text-neutral-400">({e.actorRole}) · {dateTime(e.createdAt)}</span>
                </p>
                {e.reason && <p className="mt-1 text-neutral-600 dark:text-neutral-400">Reason: {e.reason}</p>}
                {(e.before !== null || e.after !== null) && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs text-neutral-500 dark:text-neutral-400">Before / after</summary>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <pre className="overflow-x-auto rounded-lg bg-neutral-50 p-2 text-xs dark:bg-neutral-900">{JSON.stringify(e.before, null, 2)}</pre>
                      <pre className="overflow-x-auto rounded-lg bg-neutral-50 p-2 text-xs dark:bg-neutral-900">{JSON.stringify(e.after, null, 2)}</pre>
                    </div>
                  </details>
                )}
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={Math.max(1, Math.ceil(query.data.total / query.data.limit))} total={query.data.total} noun="entry" onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
