import * as React from 'react';
import { cn } from '@/lib/utils';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        rows={4}
        className={cn(
          'w-full resize-y rounded-xl border border-neutral-300 bg-transparent px-3 py-2.5 text-base outline-none transition-colors placeholder:text-neutral-400 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 disabled:opacity-60 aria-invalid:border-red-500 sm:text-sm dark:border-neutral-700',
          className,
        )}
        {...props}
      />
    );
  },
);
