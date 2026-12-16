'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { isAdminUser } from '@/modules/admin/permissions';
import { useAuth } from '@/providers/auth-provider';

const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/tasks', label: 'Tasks' },
  { href: '/projects', label: 'Projects' },
  { href: '/my-modules', label: 'My Modules' },
  { href: '/modules', label: 'Catalogue' },
  { href: '/billing', label: 'Billing' },
];

/** Interim top bar; the collapsible sidebar and full navigation arrive with the dashboard phase. */
export function DashboardHeader() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  // Shown only to accounts holding an admin permission. The backend re-checks every admin request.
  const items = isAdminUser(user) ? [...NAV, { href: '/admin', label: 'Admin' }] : NAV;
  const isActive = (href: string) => (href === '/admin' ? pathname.startsWith('/admin') : pathname === href);

  const onLogout = async () => {
    setBusy(true);
    try {
      await logout();
    } catch {
      toast.error('Could not reach the server, but you have been signed out locally.');
    }
  };

  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/80">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="text-lg font-semibold tracking-tight">
          Life<span className="text-indigo-600 dark:text-indigo-400">OS</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {items.map((item) => (
            <NavLink key={item.href} {...item} active={isActive(item.href)} />
          ))}
        </nav>
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden truncate text-sm text-neutral-500 dark:text-neutral-400 xl:block">{user?.email}</span>
          <Button variant="outline" className="whitespace-nowrap" onClick={onLogout} loading={busy} aria-label="Log out">
            <LogOut className="size-4" aria-hidden />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </div>
      </div>
      {/* Small screens: scrollable second row so nothing overflows the page. */}
      <nav aria-label="Main" className="flex gap-1 overflow-x-auto border-t border-neutral-100 px-3 py-1.5 lg:hidden dark:border-neutral-900">
        {items.map((item) => (
          <NavLink key={item.href} {...item} active={isActive(item.href)} />
        ))}
      </nav>
    </header>
  );
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex min-h-10 shrink-0 items-center rounded-lg px-3 text-sm font-medium transition-colors',
        active
          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
          : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800',
      )}
    >
      {label}
    </Link>
  );
}
