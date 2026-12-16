'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ApiError } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { adminApi } from './admin.api';
import { PageTitle, Pill, Row, Rows, Skeleton, dateTime, statusTone } from './admin-ui';

export function OrdersView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: ['admin', 'orders', page, status, search],
    queryFn: () => adminApi.orders({ page, limit: 20, status, search }),
    placeholderData: (prev) => prev,
  });

  return (
    <div className="space-y-5">
      <PageTitle title="Orders" subtitle="Read-only. Payment outcomes come from Razorpay confirmation, never from a manual edit." />
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
        <Input aria-label="Search by receipt" placeholder="Receipt, e.g. lo_65…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <Select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {['created', 'pending_payment', 'paid', 'failed', 'cancelled', 'refunded'].map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </Select>
      </div>
      {query.isLoading && <Skeleton />}
      {query.error && (
        <ErrorState message={query.error instanceof ApiError ? query.error.message : 'Could not load orders.'} onRetry={() => void query.refetch()} />
      )}
      {query.data && query.data.orders.length === 0 && <EmptyState title="No orders" description="Orders appear here once users start purchasing." />}
      {query.data && query.data.orders.length > 0 && (
        <>
          <Rows>
            {query.data.orders.map((o) => (
              <Row key={o.id}>
                <div className="min-w-0">
                  <p className="truncate font-medium">{o.items.map((i) => i.moduleName).join(', ')}</p>
                  <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{o.userEmail ?? 'Unknown user'} · {o.receipt}</p>
                  <p className="break-all text-xs text-neutral-500 dark:text-neutral-400">
                    {dateTime(o.createdAt)}
                    {o.payment && ` · ${o.payment.gatewayPaymentId}`}
                    {o.payment?.failureDescription && ` · ${o.payment.failureDescription}`}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="tabular-nums">{formatMoney(o.totalAmount, o.currency)}</span>
                  <Pill tone={statusTone(o.status)}>{o.status.replace('_', ' ')}</Pill>
                </div>
              </Row>
            ))}
          </Rows>
          <Pagination page={page} totalPages={Math.max(1, Math.ceil(query.data.total / query.data.limit))} total={query.data.total} noun="order" onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
