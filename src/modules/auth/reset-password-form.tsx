'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AuthShell } from '@/components/common/auth-shell';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api';
import { resetPasswordSchema, type ResetPasswordValues } from '@/lib/validation/auth';
import { authApi } from './auth.api';

export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get('token');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) });

  const reset = useMutation({
    mutationFn: (v: ResetPasswordValues) => authApi.resetPassword({ token: token ?? '', password: v.password }),
    onSuccess: () => {
      toast.success('Password updated. Please log in.');
      router.replace('/login');
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : 'Could not reset the password.'),
  });

  if (!token) {
    return (
      <AuthShell
        title="Invalid reset link"
        footer={
          <Link href="/forgot-password" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          This password reset link is missing its token. Request a new one to continue.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set a new password" description="Choose a strong password you haven't used before.">
      <form onSubmit={handleSubmit((v) => reset.mutate(v))} className="space-y-4" noValidate>
        <FormField
          id="password"
          label="New password"
          error={errors.password?.message}
          hint="At least 8 characters, with a letter and a number."
        >
          {(a) => <Input {...a} type="password" autoComplete="new-password" {...register('password')} />}
        </FormField>
        <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
          {(a) => <Input {...a} type="password" autoComplete="new-password" {...register('confirmPassword')} />}
        </FormField>
        <Button type="submit" block loading={reset.isPending}>
          Update password
        </Button>
      </form>
    </AuthShell>
  );
}
