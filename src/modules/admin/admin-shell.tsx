'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import { isAdminUser, visibleNav } from './permissions';

/**
 * Admin frame with section navigation. Hiding links is a courtesy; every admin API call is
 * checked again by the backend, so typing a URL by hand gets nothing the account is not allowed.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!isAdminUser(user)) {
    return (
      <div className="mx-auto max-w-md py-16 text-center" role="alert">
        <ShieldAlert className="mx-auto size-10 text-amber-600" aria-hidden />
        <h1 className="mt-4 text-xl font-semibold">Admin access required</h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Your account does not have any admin permissions.</p>
        <Link href="/dashboard" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Admin" className="-mx-1 flex gap-1 overflow-x-auto border-b border-neutral-200 pb-2 dark:border-neutral-800">
        {visibleNav(user).map((item) => {
          const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-10 shrink-0 items-center rounded-lg px-3 text-sm font-medium',
                active
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800',
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
}
