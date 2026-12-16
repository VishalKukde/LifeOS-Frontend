'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';

function FullPageSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="Loading">
      <Loader2 className="size-6 animate-spin text-indigo-600 dark:text-indigo-400" />
    </div>
  );
}

/**
 * UX guard only. The real security boundary is the backend, which rejects every protected
 * request without a valid session.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isLoading, user, router, pathname]);

  if (isLoading || !user) return <FullPageSpinner />;
  return <>{children}</>;
}

/** For login/signup/recovery pages: signed-in users are sent to the dashboard. */
export function GuestOnly({ children, to = '/dashboard' }: { children: React.ReactNode; to?: string }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) router.replace(to);
  }, [isLoading, user, router, to]);

  if (isLoading || user) return <FullPageSpinner />;
  return <>{children}</>;
}
