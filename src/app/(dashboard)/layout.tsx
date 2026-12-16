import { Suspense } from 'react';
import { RequireAuth } from '@/components/common/route-guards';
import { DashboardHeader } from '@/components/layout/dashboard-header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    // RequireAuth reads the current path, which is only known at request time on dynamic routes
    // such as /checkout/[orderId]. The boundary lets the shell prerender while that streams in.
    <Suspense fallback={<div className="min-h-dvh" aria-busy="true" />}>
      <RequireAuth>
        <div className="min-h-dvh">
          <DashboardHeader />
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </div>
      </RequireAuth>
    </Suspense>
  );
}
