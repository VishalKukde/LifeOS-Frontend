import { describe, expect, it } from 'vitest';
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signupSchema } from './auth';

const valid = { name: 'Vishal', email: 'a@b.com', password: 'Passw0rdOK', confirmPassword: 'Passw0rdOK' };

describe('signupSchema', () => {
  it('accepts valid input and trims/validates the email', () => {
    expect(signupSchema.safeParse({ ...valid, email: '  a@b.com ' }).success).toBe(true);
  });
  it('rejects short, letter-less and number-less passwords', () => {
    for (const password of ['Ab1', '12345678', 'abcdefgh']) {
      expect(signupSchema.safeParse({ ...valid, password, confirmPassword: password }).success).toBe(false);
    }
  });
  it('rejects mismatched confirmation on the confirm field', () => {
    const r = signupSchema.safeParse({ ...valid, confirmPassword: 'different1' });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0]?.path).toEqual(['confirmPassword']);
  });
  it('rejects an invalid email and an empty name', () => {
    expect(signupSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...valid, name: '  ' }).success).toBe(false);
  });
});

describe('loginSchema / forgotPasswordSchema / resetPasswordSchema', () => {
  it('requires email and password for login', () => {
    expect(loginSchema.safeParse({ email: '', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
  });
  it('requires a valid email to request a reset', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'bad' }).success).toBe(false);
  });
  it('applies password rules and confirmation on reset', () => {
    expect(resetPasswordSchema.safeParse({ password: 'Passw0rdOK', confirmPassword: 'Passw0rdOK' }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ password: 'Passw0rdOK', confirmPassword: 'nope' }).success).toBe(false);
  });
});
