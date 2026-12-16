import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { ModuleDetail } from '@/modules/module-catalogue/module-detail';

export const metadata: Metadata = { title: 'Module · LifeOS' };

async function DetailBySlug({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ModuleDetail slug={slug} />;
}

export default function ModuleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />}>
          <DetailBySlug params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
