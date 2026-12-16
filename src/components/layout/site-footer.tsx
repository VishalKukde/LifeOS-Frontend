import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          <span className="font-semibold text-neutral-900 dark:text-neutral-100">
            Life<span className="text-indigo-600 dark:text-indigo-400">OS</span>
          </span>{' '}
          · One home for your personal trackers.
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-500 dark:text-neutral-400">
          <a href="#modules" className="hover:text-neutral-900 dark:hover:text-white">Modules</a>
          <Link href="/login" className="hover:text-neutral-900 dark:hover:text-white">Log in</Link>
          <Link href="/signup" className="hover:text-neutral-900 dark:hover:text-white">Sign up</Link>
        </nav>
      </div>
    </footer>
  );
}
