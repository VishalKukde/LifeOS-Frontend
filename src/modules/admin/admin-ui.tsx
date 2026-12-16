import { cn } from '@/lib/utils';

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

const TONES = {
  neutral: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
  good: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  warn: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  bad: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  info: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
} as const;

export function Pill({ tone = 'neutral', children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', TONES[tone])}>{children}</span>;
}

export const statusTone = (s: string): keyof typeof TONES =>
  ({ active: 'good', paid: 'good', captured: 'good', suspended: 'warn', pending_payment: 'warn', created: 'neutral', failed: 'bad', disabled: 'bad', revoked: 'bad', refunded: 'info', expired: 'warn' } as Record<string, keyof typeof TONES>)[s] ?? 'neutral';

/** Bordered list container; rows stack on phones and spread out from `sm` up. */
export function Rows({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">{children}</ul>;
}

export function Row({ children }: { children: React.ReactNode }) {
  return <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">{children}</li>;
}

export const dateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export function Skeleton() {
  return <div className="h-40 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />;
}
