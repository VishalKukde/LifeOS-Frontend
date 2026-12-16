import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Only allow same-site relative redirects, to avoid open-redirect abuse via ?next=. */
export function safeRedirectPath(next: string | null | undefined, fallback = '/dashboard'): string {
  // Browsers strip tabs and newlines inside URLs, so '/<TAB>/evil.com' would become '//evil.com'.
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\') || /[\u0000-\u001f\u007f]/.test(next)) return fallback;
  return next;
}
