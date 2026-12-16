'use client';

import { ModuleCard, ModuleCardSkeletons } from '@/components/common/module-card';
import { Button } from '@/components/ui/button';
import { useModuleViews } from './use-module-views';

export function CatalogueList() {
  const { views, loading, error, refetch } = useModuleViews();

  if (loading) return <ModuleCardSkeletons count={8} />;
  if (error) {
    return (
      <div className="rounded-2xl border border-neutral-200 p-8 text-center dark:border-neutral-800" role="alert">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">We could not load the modules.</p>
        <Button className="mt-4" variant="outline" onClick={refetch}>
          Try again
        </Button>
      </div>
    );
  }
  if (views.length === 0) {
    return <p className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400">No modules are available yet.</p>;
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {views.map((view) => (
        <ModuleCard key={view.module.id} view={view} showAccess={view.access !== null} />
      ))}
    </ul>
  );
}
