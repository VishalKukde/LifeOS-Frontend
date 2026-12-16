'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { signupSchema, type SignupValues } from '@/lib/validation/auth';
import { useAuth } from '@/providers/auth-provider';
import { authApi } from './auth.api';

export function SignupForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignupValues>({ resolver: zodResolver(signupSchema) });

  const signup = useMutation({
    mutationFn: ({ name, email, password }: SignupValues) => authApi.signup({ name, email, password }),
    onSuccess: (user) => {
      setUser(user);
      toast.success('Account created. Welcome to LifeOS!');
      router.replace('/dashboard');
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === 'EMAIL_IN_USE') {
        setError('email', { message: 'An account with this email already exists' });
        return;
      }
      if (err instanceof ApiError && err.errors.length) {
        for (const e of err.errors) {
          if (e.path === 'name' || e.path === 'email' || e.path === 'password') {
            setError(e.path, { message: e.message });
          }
        }
        return;
      }
      toast.error(err instanceof ApiError ? err.message : 'Could not create the account. Try again.');
    },
  });

  return (
    <GuestOnly>
      <AuthShell
        title="Create your account"
        description="Start with the Task Tracker. Add more modules whenever you need them."
        footer={
          <>
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
              Log in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit((v) => signup.mutate(v))} className="space-y-4" noValidate>
          <FormField id="name" label="Name" error={errors.name?.message}>
            {(a) => <Input {...a} autoComplete="name" {...register('name')} />}
          </FormField>
          <FormField id="email" label="Email" error={errors.email?.message}>
            {(a) => <Input {...a} type="email" autoComplete="email" inputMode="email" {...register('email')} />}
          </FormField>
          <FormField
            id="password"
            label="Password"
            error={errors.password?.message}
            hint="At least 8 characters, with a letter and a number."
          >
            {(a) => <Input {...a} type="password" autoComplete="new-password" {...register('password')} />}
          </FormField>
          <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
            {(a) => <Input {...a} type="password" autoComplete="new-password" {...register('confirmPassword')} />}
          </FormField>
          <Button type="submit" block loading={signup.isPending}>
            Create account
          </Button>
        </form>
      </AuthShell>
    </GuestOnly>
  );
}
