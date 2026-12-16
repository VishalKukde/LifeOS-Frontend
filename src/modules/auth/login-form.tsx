'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AuthShell } from '@/components/common/auth-shell';
import { GuestOnly } from '@/components/common/route-guards';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api';
import { safeRedirectPath } from '@/lib/utils';
import { loginSchema, type LoginValues } from '@/lib/validation/auth';
import { useAuth } from '@/providers/auth-provider';
import { authApi } from './auth.api';

export function LoginForm() {
  const router = useRouter();
  const next = safeRedirectPath(useSearchParams().get('next'));
  const { setUser } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => {
      setUser(user);
      router.replace(next);
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : 'Could not log in. Try again.'),
  });

  return (
    <GuestOnly to={next}>
      <AuthShell
        title="Welcome back"
        description="Log in to your LifeOS account."
        footer={
          <>
            New to LifeOS?{' '}
            <Link href="/signup" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit((v) => login.mutate(v))} className="space-y-4" noValidate>
          <FormField id="email" label="Email" error={errors.email?.message}>
            {(a) => <Input {...a} type="email" autoComplete="email" inputMode="email" {...register('email')} />}
          </FormField>
          <FormField id="password" label="Password" error={errors.password?.message}>
            {(a) => <Input {...a} type="password" autoComplete="current-password" {...register('password')} />}
          </FormField>
          <div className="text-right text-sm">
            <Link href="/forgot-password" className="text-indigo-600 dark:text-indigo-400 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" block loading={login.isPending}>
            Log in
          </Button>
        </form>
      </AuthShell>
    </GuestOnly>
  );
}
