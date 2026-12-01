import { describe, it, expect } from 'vitest';
import { Reflector } from '@nestjs/core';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  function createMockContext(user: any) {
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as unknown as ExecutionContext;
  }

  it('allows access when no roles are required on the endpoint', () => {
    reflector.getAllAndOverride = () => undefined;
    const context = createMockContext({ id: '1', role: 'VIEWER' });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('throws ForbiddenException when user is not present', () => {
    reflector.getAllAndOverride = () => ['ADMIN', 'OWNER'];
    const context = createMockContext(null);
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when user role does not match required roles', () => {
    reflector.getAllAndOverride = () => ['ADMIN', 'OWNER'];
    const context = createMockContext({ id: '1', role: 'VIEWER' });
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('allows access when user role matches one of the required roles', () => {
    reflector.getAllAndOverride = () => ['ADMIN', 'OWNER'];
    const context = createMockContext({ id: '1', role: 'ADMIN' });
    expect(guard.canActivate(context)).toBe(true);
  });
});
