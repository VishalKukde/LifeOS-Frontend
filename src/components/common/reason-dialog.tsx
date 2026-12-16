'use client';

import { useState } from 'react';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

/**
 * Collects the written reason that sensitive admin actions require (it is stored in the audit log).
 * `children` can hold extra fields shown above the reason.
 */
export function ReasonDialog({
  open,
  title,
  description,
  confirmLabel,
  danger,
  loading,
  onSubmit,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  danger?: boolean;
  loading?: boolean;
  onSubmit: (reason: string) => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const trimmed = reason.trim();
  const error = touched && trimmed.length < 3 ? 'Enter a reason of at least 3 characters.' : undefined;

  return (
    <Dialog open={open} onClose={onClose} title={title} {...(description ? { description } : {})}>
      <form
        className="space-y-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (trimmed.length >= 3) onSubmit(trimmed);
        }}
      >
        {children}
        <FormField id="reason" label="Reason" error={error} hint="Recorded in the audit log.">
          {(p) => <Textarea {...p} rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />}
        </FormField>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading} className={danger ? 'bg-red-600 hover:bg-red-500 active:bg-red-700' : ''}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
