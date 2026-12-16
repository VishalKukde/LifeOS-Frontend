'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check } from 'lucide-react';
import { toast } from 'sonner';
import { billingApi } from '@/modules/billing/billing.api';
import { AccessBadge, priceText } from '@/components/common/module-card';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { ModuleIcon } from '@/lib/module-icons';
import { useAuth } from '@/providers/auth-provider';
import { MODULE_ROUTES, modulesApi } from './modules.api';
import { useModuleViews } from './use-module-views';

const linkBtn =
  'inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500';

export function ModuleDetail({ slug }: { slug: string }) {
  const { user } = useAuth();
  const moduleQuery = useQuery({ queryKey: ['modules', slug], queryFn: () => modulesApi.get(slug), retry: false });
  const { views } = useModuleViews();
  const router = useRouter();
  // Only the module slug is sent; the server decides the price.
  const purchase = useMutation({
    mutationFn: () => billingApi.createOrder(slug),
    onSuccess: (order) => router.push(`/checkout/${order.id}`),
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Could not start the purchase.'),
  });

  if (moduleQuery.isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />;
  }
  if (moduleQuery.error) {
    const notFound = moduleQuery.error instanceof ApiError && moduleQuery.error.status === 404;
    return (
      <div className="py-16 text-center" role="alert">
        <h1 className="text-xl font-semibold">{notFound ? 'Module not found' : 'Something went wrong'}</h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
          {notFound ? 'This module does not exist or is not available.' : 'Please try again in a moment.'}
        </p>
        <Link href="/modules" className={`${linkBtn} mt-6 bg-indigo-600 text-white hover:bg-indigo-500`}>
          Browse modules
        </Link>
      </div>
    );
  }

  const m = moduleQuery.data!;
  const access = views.find((v) => v.module.id === m.id)?.access ?? null;
  const unlocked = access?.state === 'active';
  const route = MODULE_ROUTES[m.slug];

  return (
    <article>
      <Link href="/modules" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
        <ArrowLeft className="size-4" aria-hidden /> All modules
      </Link>

      <header className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 dark:text-indigo-400 dark:bg-indigo-950 dark:text-indigo-300">
            <ModuleIcon name={m.icon} className="size-6" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{m.name}</h1>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">{m.description}</p>
          </div>
        </div>
        {user && <AccessBadge access={access} />}
      </header>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <section className="md:col-span-2">
          <h2 className="font-semibold">What&apos;s included</h2>
          {m.features.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {m.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">Feature details will be announced.</p>
          )}
        </section>

        <aside className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Price</p>
          <p className="mt-1 text-lg font-semibold">{priceText(m)}</p>
          {m.billingType === 'subscription' && (
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">Billed per {m.billingInterval ?? 'period'}.</p>
          )}

          <div className="mt-5 flex flex-col gap-2">
            {!user && (
              <>
                <Link href="/signup" className={`${linkBtn} bg-indigo-600 text-white hover:bg-indigo-500`}>
                  Sign up to get started
                </Link>
                <Link href="/login" className={`${linkBtn} border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800`}>
                  Log in
                </Link>
              </>
            )}
            {user && unlocked && route && (
              <Link href={route} className={`${linkBtn} bg-indigo-600 text-white hover:bg-indigo-500`}>
                Open {m.name}
              </Link>
            )}
            {user && unlocked && !route && (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">You have access. This module is not built yet.</p>
            )}
            {user && !unlocked && m.isPurchasable && (
              <>
                <Button onClick={() => purchase.mutate()} loading={purchase.isPending}>
                  Purchase
                </Button>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">You will review the order before paying.</p>
              </>
            )}
            {user && !unlocked && !m.isPurchasable && (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">This module is not available to purchase yet.</p>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
