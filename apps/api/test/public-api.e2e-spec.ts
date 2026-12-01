import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { INestApplication } from '@nestjs/common';
import * as crypto from 'crypto';
import request from 'supertest';
import { createE2eApp } from './e2e-helper';

describe('Public API v1 & Tenant Isolation (E2E)', () => {
  let app: INestApplication;
  let mockPrisma: any;

  beforeAll(async () => {
    const ctx = await createE2eApp();
    app = ctx.app;
    mockPrisma = ctx.mockPrisma;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    mockPrisma.apiKey.findUnique.mockReset().mockResolvedValue(null);
    mockPrisma.instagramAccount.findFirst.mockReset().mockResolvedValue(null);
  });

  it('rejects missing or malformed API keys with 401', async () => {
    const missing = await request(app.getHttpServer()).get('/api/v1/contacts');
    expect(missing.status).toBe(401);

    const malformed = await request(app.getHttpServer())
      .get('/api/v1/contacts')
      .set('X-API-Key', 'bad_prefix_123');
    expect(malformed.status).toBe(401);
  });

  it('authenticates valid inst_live_ key via SHA-256 hash and enforces companyId tenant isolation', async () => {
    const rawKey = 'inst_live_testkey_company_a_1234567890';
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    mockPrisma.apiKey.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.keyHash === keyHash) {
        return { id: 'key_a', companyId: 'comp_a', name: 'Company A Key' };
      }
      return null;
    });

    // Company A has no connected account -> 400
    mockPrisma.instagramAccount.findFirst.mockResolvedValueOnce(null);
    const noAcc = await request(app.getHttpServer())
      .get('/api/v1/contacts')
      .set('X-API-Key', rawKey);
    expect(noAcc.status).toBe(400);
    expect(mockPrisma.instagramAccount.findFirst).toHaveBeenCalledWith({
      where: { companyId: 'comp_a' },
      orderBy: { connectedAt: 'asc' },
    });

    // Company A has an account -> 200 and contacts query is scoped to Company A's account
    mockPrisma.instagramAccount.findFirst.mockResolvedValueOnce({
      id: 'acc_a',
      companyId: 'comp_a',
    });
    const okRes = await request(app.getHttpServer())
      .get('/api/v1/contacts')
      .set('X-API-Key', rawKey);
    expect(okRes.status).toBe(200);
  });
});
