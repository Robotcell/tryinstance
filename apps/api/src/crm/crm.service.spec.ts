import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { CrmService } from './crm.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CrmService - Audience List Reassignment Tenant Isolation', () => {
  let crmService: CrmService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      audienceList: {
        findFirst: vi.fn(),
      },
      contactCapture: {
        findUnique: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      instagramAccount: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      audienceListMember: {
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
        create: vi.fn().mockResolvedValue({}),
        upsert: vi.fn().mockResolvedValue({}),
      },
    };
    crmService = new CrmService(mockPrisma as unknown as PrismaService);
  });

  describe('reassignContactAudienceList', () => {
    it('throws NotFoundException if audience list does not belong to company', async () => {
      mockPrisma.audienceList.findFirst.mockResolvedValue(null);

      await expect(
        crmService.reassignContactAudienceList('company_1', 'contact_1', 'list_1', 'set'),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException if contact does not belong to company account (IDOR prevention)', async () => {
      mockPrisma.audienceList.findFirst.mockResolvedValue({ id: 'list_1', companyId: 'company_1' });
      mockPrisma.contactCapture.findUnique.mockResolvedValue({
        id: 'contact_victim',
        instagramAccountId: 'ig_victim_account',
      });
      // Tenant lookup for the victim account under company_1 returns null
      mockPrisma.instagramAccount.findFirst.mockResolvedValue(null);

      await expect(
        crmService.reassignContactAudienceList('company_1', 'contact_victim', 'list_1', 'set'),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.audienceListMember.deleteMany).not.toHaveBeenCalled();
      expect(mockPrisma.contactCapture.update).not.toHaveBeenCalled();
    });

    it('successfully reassigns contact when tenant owns list and contact', async () => {
      mockPrisma.audienceList.findFirst.mockResolvedValue({ id: 'list_1', companyId: 'company_1' });
      mockPrisma.contactCapture.findUnique.mockResolvedValue({
        id: 'contact_1',
        instagramAccountId: 'ig_1',
      });
      mockPrisma.instagramAccount.findFirst.mockResolvedValue({ id: 'ig_1', companyId: 'company_1' });

      const res = await crmService.reassignContactAudienceList('company_1', 'contact_1', 'list_1', 'set');
      expect(res).toEqual({ success: true });
      expect(mockPrisma.audienceListMember.deleteMany).toHaveBeenCalledWith({
        where: { contactCaptureId: 'contact_1' },
      });
      expect(mockPrisma.audienceListMember.create).toHaveBeenCalledWith({
        data: { audienceListId: 'list_1', contactCaptureId: 'contact_1' },
      });
      expect(mockPrisma.contactCapture.update).toHaveBeenCalledWith({
        where: { id: 'contact_1' },
        data: { targetAudienceListId: 'list_1' },
      });
    });
  });

  describe('bulkAssignAudienceList', () => {
    it('returns count 0 and ignores unauthorized contacts on move', async () => {
      mockPrisma.audienceList.findFirst.mockResolvedValue({ id: 'list_1', companyId: 'company_1' });
      mockPrisma.instagramAccount.findMany.mockResolvedValue([{ id: 'ig_1' }]);
      // Only contact_1 is valid for company_1, contact_victim is excluded by database query
      mockPrisma.contactCapture.findMany.mockResolvedValue([{ id: 'contact_1' }]);

      const res = await crmService.bulkAssignAudienceList(
        'company_1',
        ['contact_1', 'contact_victim'],
        'list_1',
        'move',
      );

      expect(res).toEqual({ count: 1 });
      // Only valid contact was deleted/moved, victim contact was untouched
      expect(mockPrisma.audienceListMember.deleteMany).toHaveBeenCalledWith({
        where: { contactCaptureId: { in: ['contact_1'] } },
      });
    });

    it('returns count 0 without deleting anything if none of the contacts belong to tenant', async () => {
      mockPrisma.audienceList.findFirst.mockResolvedValue({ id: 'list_1', companyId: 'company_1' });
      mockPrisma.instagramAccount.findMany.mockResolvedValue([{ id: 'ig_1' }]);
      mockPrisma.contactCapture.findMany.mockResolvedValue([]);

      const res = await crmService.bulkAssignAudienceList(
        'company_1',
        ['contact_victim_1', 'contact_victim_2'],
        'list_1',
        'move',
      );

      expect(res).toEqual({ count: 0 });
      expect(mockPrisma.audienceListMember.deleteMany).not.toHaveBeenCalled();
    });
  });
});

