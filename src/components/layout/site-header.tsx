import Link from 'next/link';
import { AuthButtons } from './auth-buttons';

const NAV = [
  { href: '#modules', label: 'Modules' },
  { href: '#how-it-works', label: 'How it works' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200/70 bg-white/80 backdrop-blur dark:border-neutral-800/70 dark:bg-neutral-950/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Life<span className="text-indigo-600 dark:text-indigo-400">OS</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm text-neutral-600 md:flex dark:text-neutral-400">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="transition-colors hover:text-neutral-950 dark:hover:text-white">
              {item.label}
            </a>
          ))}
        </nav>
        <AuthButtons />
      </div>
    </header>
  );
}
