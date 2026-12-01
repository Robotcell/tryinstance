import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { BioLinksService, isReservedSlug } from './bio-links.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BioLinksService - Slug Validation & Availability', () => {
  let service: BioLinksService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'user_1',
          company: { id: 'comp_1', name: 'Acme Corp', companyId: 'acme' },
        }),
      },
      bioPage: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
    };

    service = new BioLinksService(
      mockPrisma as unknown as PrismaService,
      { dispatchLead: vi.fn().mockResolvedValue({ success: true }) } as any,
    );
  });

  describe('isReservedSlug', () => {
    it('correctly detects system-reserved paths', () => {
      expect(isReservedSlug('admin')).toBe(true);
      expect(isReservedSlug('settings')).toBe(true);
      expect(isReservedSlug('api')).toBe(true);
      expect(isReservedSlug('faq')).toBe(true);
      expect(isReservedSlug('mybrand')).toBe(false);
      expect(isReservedSlug('nike')).toBe(false);
    });
  });

  describe('checkSlugAvailability', () => {
    it('rejects short or empty slugs', async () => {
      const res = await service.checkSlugAvailability('user_1', 'a');
      expect(res.available).toBe(false);
      expect(res.reason).toBe('invalid');
    });

    it('rejects reserved system routes', async () => {
      const res = await service.checkSlugAvailability('user_1', 'admin');
      expect(res.available).toBe(false);
      expect(res.reason).toBe('reserved');
    });

    it('allows the user their current slug', async () => {
      mockPrisma.bioPage.findUnique.mockResolvedValueOnce({
        id: 'bio_1',
        companyId: 'comp_1',
        slug: 'mybrand',
      });

      const res = await service.checkSlugAvailability('user_1', 'mybrand');
      expect(res.available).toBe(true);
      expect(res.cleanSlug).toBe('mybrand');
    });

    it('flags taken usernames from other users', async () => {
      mockPrisma.bioPage.findUnique
        .mockResolvedValueOnce({
          id: 'bio_1',
          companyId: 'comp_1',
          slug: 'mybrand',
        })
        .mockResolvedValueOnce({
          id: 'bio_2',
        });

      const res = await service.checkSlugAvailability('user_1', 'otherbrand');
      expect(res.available).toBe(false);
      expect(res.reason).toBe('taken');
    });

    it('returns available when username is free', async () => {
      mockPrisma.bioPage.findUnique
        .mockResolvedValueOnce({
          id: 'bio_1',
          companyId: 'comp_1',
          slug: 'mybrand',
        })
        .mockResolvedValueOnce(null);

      const res = await service.checkSlugAvailability('user_1', 'brandfree');
      expect(res.available).toBe(true);
    });
  });

  describe('updateSettings with slug reservation', () => {
    it('throws BadRequestException when updating to a reserved slug', async () => {
      mockPrisma.bioPage.findUnique.mockResolvedValueOnce({
        id: 'bio_1',
        companyId: 'comp_1',
        slug: 'mybrand',
      });

      await expect(
        service.updateSettings('user_1', { slug: 'admin' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when updating to an already taken slug', async () => {
      mockPrisma.bioPage.findUnique
        .mockResolvedValueOnce({
          id: 'bio_1',
          companyId: 'comp_1',
          slug: 'mybrand',
        })
        .mockResolvedValueOnce({
          id: 'bio_someone_else',
          slug: 'takenhandle',
        });

      await expect(
        service.updateSettings('user_1', { slug: 'takenhandle' }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
