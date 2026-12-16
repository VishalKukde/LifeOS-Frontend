'use client';

import Link from 'next/link';
import { ModuleCard, ModuleCardSkeletons } from '@/components/common/module-card';
import { Button } from '@/components/ui/button';
import { useModuleViews } from './use-module-views';

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function MyModules() {
  const { views, loading, error, refetch } = useModuleViews();
  const active = views.filter((v) => v.access?.state === 'active');
  const other = views.filter((v) => v.access?.state !== 'active');

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Modules</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Modules you can use, and the ones still locked.{' '}
          <Link href="/modules" className="text-indigo-600 underline underline-offset-2 dark:text-indigo-400">
            Browse the catalogue
          </Link>
        </p>
      </div>

      {loading && <ModuleCardSkeletons count={4} />}

      {error && !loading && (
        <div className="rounded-2xl border border-neutral-200 p-8 text-center dark:border-neutral-800" role="alert">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">We could not load your modules.</p>
          <Button className="mt-4" variant="outline" onClick={refetch}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && (
        <>
          <Section title="Active">
            {active.length > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {active.map((v) => (
                  <ModuleCard key={v.module.id} view={v} />
                ))}
              </ul>
            ) : (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">You have no active modules yet.</p>
            )}
          </Section>
          {other.length > 0 && (
            <Section title="Locked and unavailable" hint="Expired, revoked and not-yet-purchased modules appear here.">
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {other.map((v) => (
                  <ModuleCard key={v.module.id} view={v} />
                ))}
              </ul>
            </Section>
          )}
        </>
      )}
    </div>
  );
}
