import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/modules/auth/forgot-password-form';

export const metadata: Metadata = { title: 'Forgot password · LifeOS' };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
