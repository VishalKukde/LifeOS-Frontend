'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ErrorState } from '@/components/common/empty-state';
import { formatMoney } from '@/lib/format';
import { adminApi } from './admin.api';
import { PageTitle, Skeleton } from './admin-ui';

function Stat({ label, value, href, note }: { label: string; value: string | number; href: string; note?: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-neutral-200 p-5 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{note}</p>}
    </Link>
  );
}

export function OverviewView() {
  const query = useQuery({ queryKey: ['admin', 'overview'], queryFn: adminApi.overview });
  const d = query.data;
  return (
    <div className="space-y-5">
      <PageTitle title="Admin overview" subtitle="Only the sections your permissions allow are shown." />
      {query.isLoading && <Skeleton />}
      {query.error && <ErrorState message="Could not load the overview." onRetry={() => void query.refetch()} />}
      {d && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {d.users && <Stat label="Users" value={d.users.total} href="/admin/users" note={`${d.users.inactive} suspended or disabled`} />}
          {d.orders && (
            <Stat
              label="Paid orders"
              value={d.orders.paid}
              href="/admin/orders"
              note={`${d.orders.open} awaiting payment · ${formatMoney(d.orders.paidTotalMinor, 'INR')} total`}
            />
          )}
          {d.entitlements && <Stat label="Admin-granted access" value={d.entitlements.adminGrants} href="/admin/entitlements" />}
          {d.audit && <Stat label="Audit entries (7 days)" value={d.audit.last7Days} href="/admin/audit" />}
        </div>
      )}
    </div>
  );
}
