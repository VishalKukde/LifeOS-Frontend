import { Suspense } from 'react';
import { connection } from 'next/server';
import { API_BASE_URL } from '@/lib/env';

type Health = { ok: boolean; mongo?: boolean; redis?: boolean };

async function getHealth(): Promise<Health> {
  try {
    const res = await fetch(`${API_BASE_URL}/ready`, { cache: 'no-store' });
    const body = await res.json();
    return { ok: res.ok, mongo: body?.data?.mongo, redis: body?.data?.redis };
  } catch {
    return { ok: false };
  }
}

async function ApiStatus() {
  await connection(); // live data: render per request
  const health = await getHealth();
  return (
    <p className="text-sm">
      API: <strong>{health.ok ? 'ready' : 'unreachable / not ready'}</strong>
      {health.ok &&
        ` (MongoDB: ${health.mongo ? 'up' : 'down'}, Redis: ${health.redis ? 'up' : 'off'})`}
    </p>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">LifeOS</h1>
      <p className="text-neutral-600 dark:text-neutral-400">Phase 1 foundation is running.</p>
      <Suspense fallback={<p className="text-sm">Checking API…</p>}>
        <ApiStatus />
      </Suspense>
    </main>
  );
}
