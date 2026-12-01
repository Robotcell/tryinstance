import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { NextAuthSessionGuard } from './next-auth-session.guard';
import { encode } from 'next-auth/jwt';

function mockContext(req: any, isPublic = false): { ctx: ExecutionContext; reflector: Reflector } {
  const reflector = {
    getAllAndOverride: vi.fn().mockReturnValue(isPublic),
  } as unknown as Reflector;
  const ctx = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
  return { ctx, reflector };
}

describe('NextAuthSessionGuard', () => {
  const origSecret = process.env.NEXTAUTH_SECRET;
  let mockPrisma: any;

  beforeEach(() => {
    process.env.NEXTAUTH_SECRET = 'nextauth-guard-test-secret-32chars';
    mockPrisma = {
      user: { findFirst: vi.fn().mockResolvedValue(null) },
      session: { findUnique: vi.fn().mockResolvedValue(null) },
    };
  });

  afterEach(() => {
    process.env.NEXTAUTH_SECRET = origSecret;
  });

  it('allows @Public() routes when no token is provided', async () => {
    const { ctx, reflector } = mockContext({ headers: {}, cookies: {} }, true);
    const guard = new NextAuthSessionGuard(reflector, mockPrisma);
    expect(await guard.canActivate(ctx)).toBe(true);
  });

  it('throws UnauthorizedException when token is missing on protected routes', async () => {
    const { ctx, reflector } = mockContext({ headers: {}, cookies: {} }, false);
    const guard = new NextAuthSessionGuard(reflector, mockPrisma);
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('authenticates valid NextAuth JWT from cookie and attaches request.user', async () => {
    const token = await encode({
      token: { id: 'user_1', email: 'owner@acme.com' },
      secret: process.env.NEXTAUTH_SECRET!,
    });
    const fakeUser = { id: 'user_1', email: 'owner@acme.com', role: 'OWNER' };
    mockPrisma.user.findFirst.mockResolvedValueOnce(fakeUser);

    const req = { headers: {}, cookies: { 'next-auth.session-token': token } };
    const { ctx, reflector } = mockContext(req, false);
    const guard = new NextAuthSessionGuard(reflector, mockPrisma);

    expect(await guard.canActivate(ctx)).toBe(true);
    expect((req as any).user).toEqual(fakeUser);
  });

  it('falls back to DB Session table for opaque x-session-token and rejects expired sessions', async () => {
    const fakeUser = { id: 'user_2', email: 'rep@acme.com', role: 'MEMBER' };
    mockPrisma.session.findUnique.mockResolvedValueOnce({
      sessionToken: 'opaque_valid',
      expires: new Date(Date.now() + 60_000),
      user: fakeUser,
    });

    const req1 = { headers: { 'x-session-token': 'opaque_valid' }, cookies: {} };
    const { ctx: ctx1, reflector: ref1 } = mockContext(req1, false);
    expect(await new NextAuthSessionGuard(ref1, mockPrisma).canActivate(ctx1)).toBe(true);
    expect((req1 as any).user).toEqual(fakeUser);

    mockPrisma.session.findUnique.mockResolvedValueOnce({
      sessionToken: 'opaque_expired',
      expires: new Date(Date.now() - 60_000),
      user: fakeUser,
    });
    const req2 = { headers: { authorization: 'Bearer opaque_expired' }, cookies: {} };
    const { ctx: ctx2, reflector: ref2 } = mockContext(req2, false);
    await expect(new NextAuthSessionGuard(ref2, mockPrisma).canActivate(ctx2)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
