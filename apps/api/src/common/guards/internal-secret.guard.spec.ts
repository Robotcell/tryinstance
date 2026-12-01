import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { InternalSecretGuard } from './internal-secret.guard';

describe('InternalSecretGuard', () => {
  const guard = new InternalSecretGuard();
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.INTERNAL_API_SECRET = 'super_secret_internal_token_123';
    (process.env as any).NODE_ENV = 'production';
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  function createMockContext(headers: Record<string, string | undefined>) {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ headers }),
      }),
    } as unknown as ExecutionContext;
  }

  it('allows access when x-internal-secret matches configured secret', () => {
    const context = createMockContext({
      'x-internal-secret': 'super_secret_internal_token_123',
    });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('allows access when x-cron-secret matches configured secret', () => {
    process.env.CRON_SECRET = 'cron_job_secret_456';
    const context = createMockContext({
      'x-cron-secret': 'cron_job_secret_456',
    });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('allows access when Authorization Bearer token matches configured secret', () => {
    const context = createMockContext({
      authorization: 'Bearer super_secret_internal_token_123',
    });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('throws UnauthorizedException when secret header is missing', () => {
    const context = createMockContext({});
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when provided secret is invalid', () => {
    const context = createMockContext({
      'x-internal-secret': 'wrong_secret_attack_attempt',
    });
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });
});
