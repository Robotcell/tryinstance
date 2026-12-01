import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { TeamController } from './team.controller';
import { ROLES_KEY } from '../common/decorators/roles.decorator';

describe('Company RBAC Enforcement', () => {
  let companyService: CompanyService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      user: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      company: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      conversation: {
        updateMany: vi.fn(),
      },
      salesPrompt: {
        upsert: vi.fn(),
      },
      profileScoringPrompt: {
        upsert: vi.fn(),
      },
    };
    companyService = new CompanyService(mockPrisma as any);
  });

  describe('CompanyController Route Decorators', () => {
    const reflector = new Reflector();

    it('requires OWNER or ADMIN for saveProgress', () => {
      const roles = reflector.get<string[]>(
        ROLES_KEY,
        CompanyController.prototype.saveProgress,
      );
      expect(roles).toEqual(['OWNER', 'ADMIN']);
    });

    it('requires OWNER or ADMIN for updateProfileScoringPrompt', () => {
      const roles = reflector.get<string[]>(
        ROLES_KEY,
        CompanyController.prototype.updateProfileScoringPrompt,
      );
      expect(roles).toEqual(['OWNER', 'ADMIN']);
    });

    it('requires OWNER or ADMIN for updateSalesPrompt', () => {
      const roles = reflector.get<string[]>(
        ROLES_KEY,
        CompanyController.prototype.updateSalesPrompt,
      );
      expect(roles).toEqual(['OWNER', 'ADMIN']);
    });
  });

  describe('CompanyService Defense-in-Depth', () => {
    it('throws ForbiddenException when VIEWER tries to saveProgress on existing company', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user_1',
        role: 'VIEWER',
        companyId: 'comp_1',
        company: { id: 'comp_1', name: 'Test Corp' },
      });

      await expect(
        companyService.saveProgress('user_1', { name: 'Hacked Name' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when MAINTAINER tries to updateSalesPrompt', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user_2',
        role: 'MAINTAINER',
        companyId: 'comp_1',
        company: { id: 'comp_1', name: 'Test Corp' },
      });

      await expect(
        companyService.updateSalesPrompt('user_2', { salesPrompt: 'Hacked prompt' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when VIEWER tries to updateProfileScoringPrompt', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user_3',
        role: 'VIEWER',
        companyId: 'comp_1',
        company: { id: 'comp_1', name: 'Test Corp' },
      });

      await expect(
        companyService.updateProfileScoringPrompt('user_3', 'Score everyone 100'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('TeamController & Strict Mode Management', () => {
    const reflector = new Reflector();

    it('requires OWNER or ADMIN for team mutations', () => {
      expect(reflector.get<string[]>(ROLES_KEY, TeamController.prototype.updateTeamSettings)).toEqual(['OWNER', 'ADMIN']);
      expect(reflector.get<string[]>(ROLES_KEY, TeamController.prototype.updateMemberRole)).toEqual(['OWNER', 'ADMIN']);
      expect(reflector.get<string[]>(ROLES_KEY, TeamController.prototype.removeMember)).toEqual(['OWNER', 'ADMIN']);
    });

    it('updates restrictMaintainerToAssigned when called by ADMIN', async () => {
      mockPrisma.company.update.mockResolvedValue({ restrictMaintainerToAssigned: true });
      const res = await companyService.updateTeamSettings(
        { id: 'admin_1', role: 'ADMIN', companyId: 'comp_1' },
        true,
      );
      expect(res).toEqual({ restrictMaintainerToAssigned: true });
    });

    it('blocks MAINTAINER from updating team settings or member roles', async () => {
      await expect(
        companyService.updateTeamSettings({ id: 'm_1', role: 'MAINTAINER', companyId: 'comp_1' }, true),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        companyService.updateTeamMemberRole({ id: 'm_1', role: 'MAINTAINER', companyId: 'comp_1' }, 'u_2', 'VIEWER'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('prevents changing OWNER role or removing OWNER, and unassigns chats on member removal', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'owner_1', companyId: 'comp_1', role: 'OWNER' });
      await expect(
        companyService.updateTeamMemberRole({ id: 'admin_1', role: 'ADMIN', companyId: 'comp_1' }, 'owner_1', 'VIEWER'),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        companyService.updateTeamMemberRole({ id: 'admin_1', role: 'ADMIN', companyId: 'comp_1' }, 'admin_1', 'VIEWER'),
      ).rejects.toThrow(BadRequestException);

      mockPrisma.user.findUnique.mockResolvedValue({ id: 'rep_1', companyId: 'comp_1', role: 'MAINTAINER' });
      mockPrisma.conversation.updateMany.mockResolvedValue({ count: 3 });
      mockPrisma.user.update.mockResolvedValue({ id: 'rep_1', companyId: null });

      const removed = await companyService.removeTeamMember(
        { id: 'admin_1', role: 'ADMIN', companyId: 'comp_1' },
        'rep_1',
      );
      expect(removed).toEqual({ success: true });
      expect(mockPrisma.conversation.updateMany).toHaveBeenCalledWith({
        where: { assignedToUserId: 'rep_1', instagramAccount: { companyId: 'comp_1' } },
        data: { assignedToUserId: null, assignedAt: null },
      });
    });
  });
});
