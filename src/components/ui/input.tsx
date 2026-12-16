import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, type = 'text', ...props }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          // text-base on mobile avoids iOS zoom-on-focus.
          'min-h-11 w-full rounded-xl border border-neutral-300 bg-transparent px-3 text-base outline-none transition-colors placeholder:text-neutral-400 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 disabled:opacity-60 aria-invalid:border-red-500 sm:text-sm dark:border-neutral-700',
          className,
        )}
        {...props}
      />
    );
  },
);
