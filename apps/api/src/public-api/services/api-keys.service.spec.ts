import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto';
import { ApiKeysService } from './api-keys.service';

describe('ApiKeysService', () => {
  let service: ApiKeysService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      apiKey: {
        create: vi.fn().mockImplementation(async ({ data }) => ({
          id: 'key_1',
          name: data.name,
          displayKey: data.displayKey,
          createdAt: new Date(),
        })),
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
        delete: vi.fn().mockResolvedValue({}),
      },
    };
    service = new ApiKeysService(mockPrisma);
  });

  it('creates an inst_live_ key and stores only its SHA-256 hash', async () => {
    const res = await service.createKey('comp_1', 'CI Key');
    expect(res.rawKey).toMatch(/^inst_live_[a-f0-9]{64}$/);
    const expectedHash = crypto.createHash('sha256').update(res.rawKey).digest('hex');
    expect(mockPrisma.apiKey.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        companyId: 'comp_1',
        keyPrefix: 'inst_live_',
        keyHash: expectedHash,
      }),
    });
  });

  it('rejects keys without inst_live_ prefix or unknown hashes', async () => {
    await expect(service.validateKey('bad_key')).rejects.toThrow(UnauthorizedException);

    mockPrisma.apiKey.findUnique.mockResolvedValueOnce(null);
    await expect(service.validateKey('inst_live_unknown')).rejects.toThrow(UnauthorizedException);
  });

  it('validates known key and returns companyId', async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValueOnce({
      id: 'key_1',
      companyId: 'comp_1',
      name: 'Prod Key',
    });
    const ctx = await service.validateKey('inst_live_abc');
    expect(ctx).toEqual({ companyId: 'comp_1', keyId: 'key_1', keyName: 'Prod Key' });
  });

  it('enforces companyId ownership on revokeKey', async () => {
    mockPrisma.apiKey.findFirst.mockResolvedValueOnce(null);
    await expect(service.revokeKey('comp_other', 'key_1')).rejects.toThrow(NotFoundException);
  });
});
