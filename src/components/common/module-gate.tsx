'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Lock } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { modulesApi } from '@/modules/module-catalogue/modules.api';

/**
 * Wraps a module's pages. Asks the backend whether the user holds an active entitlement and
 * shows a locked state if not. This is a UX layer: the module's own API routes enforce access
 * independently, so changing the URL or client state grants nothing.
 */
export function ModuleGate({ slug, children }: { slug: string; children: React.ReactNode }) {
  const { isLoading, error } = useQuery({
    queryKey: ['module-access', slug],
    queryFn: () => modulesApi.checkAccess(slug),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16" role="status" aria-label="Checking access">
        <Loader2 className="size-6 animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  if (error) {
    const locked = error instanceof ApiError && (error.status === 403 || error.status === 404);
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-neutral-200 p-8 text-center dark:border-neutral-800">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-neutral-100 dark:bg-neutral-800">
          <Lock className="size-5 text-neutral-500 dark:text-neutral-400" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-semibold">{locked ? 'This module is locked' : 'Something went wrong'}</h2>
        <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
          {locked
            ? 'You do not have access to this module yet. View its details to see how to unlock it.'
            : 'We could not check your access. Please try again.'}
        </p>
        <Link
          href={locked ? `/modules/${slug}` : '/my-modules'}
          className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500"
        >
          {locked ? 'View module' : 'Back to My Modules'}
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
