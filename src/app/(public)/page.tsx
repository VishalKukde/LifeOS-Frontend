import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers, Lock, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { MODULE_TEASERS } from '@/modules/landing/modules-data';

export const metadata: Metadata = {
  title: 'LifeOS · One home for your personal trackers',
  description:
    'LifeOS brings your tasks, money, fitness and more into one calm, modular app. Start with the Task Tracker and add modules when you need them.',
};

const STEPS = [
  {
    icon: Layers,
    title: 'Start with the Task Tracker',
    text: 'Every account includes the Task Tracker from day one, so you can get organised right away.',
  },
  {
    icon: Lock,
    title: 'Unlock modules as you need them',
    text: 'Other trackers stay locked until you purchase them, so you only get what you actually use.',
  },
  {
    icon: ShieldCheck,
    title: 'Your access, enforced',
    text: 'Module access is checked on the server for every request, not just hidden in the interface.',
  },
];

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <p className="mx-auto mb-5 inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
            Modular by design
          </p>
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            One calm place for every part of your life
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-neutral-600 sm:text-lg dark:text-neutral-400">
            LifeOS brings your personal trackers into a single, focused app. Begin with tasks, then add
            only the modules you need.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/signup"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              Get started <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-neutral-300 px-6 text-sm font-medium transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-neutral-700 dark:hover:bg-neutral-800"
            >
              Log in
            </Link>
          </div>
        </section>

        {/* Modules */}
        <section id="modules" className="scroll-mt-20 border-t border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900/40">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight">Trackers that fit together</h2>
              <p className="mt-3 text-neutral-600 dark:text-neutral-400">
                Each tracker is its own module. They share one account, one design and one dashboard.
              </p>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {MODULE_TEASERS.map(({ key, name, description, icon: Icon, status }) => (
                <li
                  key={key}
                  className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:text-indigo-400 dark:bg-indigo-950 dark:text-indigo-300">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span
                      className={
                        status === 'included'
                          ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                      }
                    >
                      {status === 'included' ? 'Included' : 'Coming soon'}
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold">{name}</h3>
                  <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Pay only for what you use</h2>
            <p className="mt-3 text-neutral-600 dark:text-neutral-400">
              LifeOS grows with you. Add trackers when you want them.
            </p>
          </div>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <Icon className="size-5 text-indigo-600 dark:text-indigo-400" aria-hidden />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Final CTA */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white sm:px-12">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ready to get organised?</h2>
            <p className="mx-auto mt-3 max-w-xl text-indigo-100">
              Create your account and start with the Task Tracker today.
            </p>
            <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Sign up
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-indigo-300 px-6 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
