'use client';

import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';

const base =
  'inline-flex min-h-10 items-center justify-center rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-4';

/** Header call-to-action: Log in / Sign up, or a Dashboard link when already signed in. */
export function AuthButtons() {
  const { user, isLoading } = useAuth();

  // Reserve the space while the session is checked, to avoid layout shift.
  if (isLoading) return <div className="h-10 w-36" aria-hidden />;

  if (user) {
    return (
      <Link href="/dashboard" className={`${base} bg-indigo-600 text-white hover:bg-indigo-500`}>
        Dashboard
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className={`${base} hover:bg-neutral-100 dark:hover:bg-neutral-800`}>
        Log in
      </Link>
      <Link href="/signup" className={`${base} bg-indigo-600 text-white hover:bg-indigo-500`}>
        Sign up
      </Link>
    </div>
  );
}
