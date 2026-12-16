import * as React from 'react';
import { cn } from '@/lib/utils';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={cn(
          'min-h-11 w-full rounded-xl border border-neutral-300 bg-transparent px-3 text-base outline-none transition-colors focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 disabled:opacity-60 sm:text-sm dark:border-neutral-700 dark:bg-neutral-900',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    );
  },
);
