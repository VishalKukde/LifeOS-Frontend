import Link from 'next/link';
import { Lock } from 'lucide-react';
import { ModuleIcon } from '@/lib/module-icons';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { accessLabel, MODULE_ROUTES, type UserModuleView } from '@/modules/module-catalogue/modules.api';

export function priceText(m: UserModuleView['module']): string {
  if (m.includedByDefault) return 'Included with your account';
  if (m.priceMinor === null || !m.isPurchasable) return 'Not available yet';
  const interval = m.billingType === 'subscription' && m.billingInterval ? ` / ${m.billingInterval}` : '';
  return `${formatMoney(m.priceMinor, m.currency)}${interval}`;
}

export function AccessBadge({ access }: { access: UserModuleView['access'] }) {
  const unlocked = access?.state === 'active';
  const bad = access?.state === 'expired' || access?.state === 'revoked';
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
        unlocked && 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
        bad && 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
        !unlocked && !bad && 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400',
      )}
    >
      {!unlocked && <Lock className="size-3" aria-hidden />}
      {accessLabel(access)}
    </span>
  );
}

/** One catalogue entry. Links to the detail page; unlocked modules also link to their app. */
export function ModuleCard({ view, showAccess = true }: { view: UserModuleView; showAccess?: boolean }) {
  const { module: m, access } = view;
  const unlocked = access?.state === 'active';
  const route = MODULE_ROUTES[m.slug];

  return (
    <li className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            'grid size-10 place-items-center rounded-xl',
            unlocked
              ? 'bg-indigo-50 text-indigo-600 dark:text-indigo-400 dark:bg-indigo-950 dark:text-indigo-300'
              : 'bg-neutral-100 text-neutral-500 dark:text-neutral-400 dark:bg-neutral-800',
          )}
        >
          <ModuleIcon name={m.icon} className="size-5" />
        </span>
        {showAccess && <AccessBadge access={access} />}
      </div>
      <h3 className="mt-4 font-semibold">{m.name}</h3>
      <p className="mt-1.5 flex-1 text-sm text-neutral-600 dark:text-neutral-400">{m.description}</p>
      <p className="mt-3 text-sm font-medium">{priceText(m)}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {unlocked && route && (
          <Link
            href={route}
            className="inline-flex min-h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Open
          </Link>
        )}
        <Link
          href={`/modules/${m.slug}`}
          className="inline-flex min-h-10 items-center rounded-xl border border-neutral-300 px-4 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Details
        </Link>
      </div>
    </li>
  );
}

export function ModuleCardSkeletons({ count = 4 }: { count?: number }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading modules">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="h-52 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" />
      ))}
    </ul>
  );
}
