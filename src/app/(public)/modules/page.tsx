import type { Metadata } from 'next';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CatalogueList } from '@/modules/module-catalogue/catalogue-list';

export const metadata: Metadata = { title: 'Modules · LifeOS' };

export default function ModulesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight">Modules</h1>
          <p className="mt-3 text-neutral-600 dark:text-neutral-400">
            Every tracker is its own module. The Task Tracker is included with your account; others unlock
            when they become available.
          </p>
        </div>
        <div className="mt-10">
          <CatalogueList />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
