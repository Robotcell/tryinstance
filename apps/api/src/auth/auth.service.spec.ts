import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService - inviteUser', () => {
  let authService: AuthService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      user: {
        findUnique: vi.fn(),
      },
      invitation: {
        create: vi.fn().mockResolvedValue({
          id: 'inv_123',
          token: 'mock-token',
          expiresAt: new Date(),
        }),
      },
    };
    authService = new AuthService(mockPrisma as unknown as PrismaService);
  });

  it('throws BadRequestException if user has no companyId', async () => {
    await expect(
      authService.inviteUser({ id: 'u1', role: 'ADMIN' }, { email: 'test@example.com' } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws ForbiddenException if currentUser has low privilege role (VIEWER)', async () => {
    await expect(
      authService.inviteUser(
        { id: 'u1', companyId: 'c1', role: 'VIEWER' },
        { email: 'test@example.com', role: 'ADMIN' } as any,
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws ForbiddenException if currentUser has role MAINTAINER', async () => {
    await expect(
      authService.inviteUser(
        { id: 'u1', companyId: 'c1', role: 'MAINTAINER' },
        { email: 'test@example.com', role: 'VIEWER' } as any,
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws ForbiddenException if attempting to invite user as OWNER', async () => {
    await expect(
      authService.inviteUser(
        { id: 'u1', companyId: 'c1', role: 'OWNER' },
        { email: 'test@example.com', role: 'OWNER' as any },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('successfully creates invitation when requested by ADMIN or OWNER', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    const result = await authService.inviteUser(
      { id: 'u1', companyId: 'c1', role: 'ADMIN' },
      { email: 'newmember@example.com', role: 'MAINTAINER' } as any,
    );

    expect(result.success).toBe(true);
    expect(result.token).toBe('mock-token');
    expect(mockPrisma.invitation.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'newmember@example.com',
          role: 'MAINTAINER',
          companyId: 'c1',
          invitedBy: 'u1',
        }),
      }),
    );
  });
});
