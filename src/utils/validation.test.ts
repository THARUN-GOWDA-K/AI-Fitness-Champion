import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './validation';

describe('validation schemas', () => {
  it('accepts valid login payload', () => {
    const parsed = loginSchema.safeParse({
      email: 'athlete@example.com',
      password: 'secret123',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects invalid login email', () => {
    const parsed = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'secret123',
    });

    expect(parsed.success).toBe(false);
  });

  it('accepts valid registration payload', () => {
    const parsed = registerSchema.safeParse({
      name: 'Athlete',
      email: 'athlete@example.com',
      password: 'strongpass1',
      confirmPassword: 'strongpass1',
      age: 29,
      height: 175,
      weight: 74,
      gender: 'male',
      activityLevel: 'moderate',
      goal: 'general_fitness',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects mismatched passwords', () => {
    const parsed = registerSchema.safeParse({
      name: 'Athlete',
      email: 'athlete@example.com',
      password: 'strongpass1',
      confirmPassword: 'different',
      age: 29,
      height: 175,
      weight: 74,
      gender: 'male',
      activityLevel: 'moderate',
      goal: 'general_fitness',
    });

    expect(parsed.success).toBe(false);
  });
});
