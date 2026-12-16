import type { Metadata } from 'next';
import { SignupForm } from '@/modules/auth/signup-form';

export const metadata: Metadata = { title: 'Sign up · LifeOS' };

export default function SignupPage() {
  return <SignupForm />;
}
