'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AuthShell } from '@/components/common/auth-shell';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api';
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/lib/validation/auth';
import { authApi } from './auth.api';

export function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema) });

  const request = useMutation({
    mutationFn: authApi.forgotPassword,
    onError: (err) => toast.error(err instanceof ApiError ? err.message : 'Something went wrong. Try again.'),
  });

  const footer = (
    <Link href="/login" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
      Back to log in
    </Link>
  );

  if (request.isSuccess) {
    return (
      <AuthShell title="Check your email" footer={footer}>
        <p className="text-sm text-neutral-600 dark:text-neutral-400" role="status">
          If an account exists for that email, we&apos;ve sent a link to reset your password. The link
          expires in 30 minutes.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      description="Enter your email and we'll send you a reset link."
      footer={footer}
    >
      <form onSubmit={handleSubmit((v) => request.mutate(v))} className="space-y-4" noValidate>
        <FormField id="email" label="Email" error={errors.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" inputMode="email" {...register('email')} />}
        </FormField>
        <Button type="submit" block loading={request.isPending}>
          Send reset link
        </Button>
      </form>
    </AuthShell>
  );
}
