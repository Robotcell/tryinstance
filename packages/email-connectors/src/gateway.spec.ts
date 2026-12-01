import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EmailGatewayService } from './gateway';
import { encryptApiKey } from './crypto';

describe('EmailGatewayService', () => {
  const origEnv = { ...process.env };
  const origFetch = global.fetch;

  beforeEach(() => {
    process.env.NEXTAUTH_SECRET = 'test-email-gateway-secret-123456';
  });

  afterEach(() => {
    process.env = { ...origEnv };
    global.fetch = origFetch;
    vi.restoreAllMocks();
  });

  it('testConnection returns success on 200', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) } as any);
    const res = await EmailGatewayService.testConnection('klaviyo', 'pk_test_123');
    expect(res.success).toBe(true);
    expect(typeof res.latencyMs).toBe('number');
  });

  it('fetchAudiences decrypts key when isEncrypted=true and returns [] on error', async () => {
    const encrypted = encryptApiKey('kit_secret_key');
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ tags: [{ id: 10, name: 'VIP' }] }),
    } as any);

    const lists = await EmailGatewayService.fetchAudiences('kit', encrypted, null, true);
    expect(lists).toEqual([{ id: '10', name: 'VIP', type: 'tag' }]);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.kit.com/v4/tags',
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-Kit-Api-Key': 'kit_secret_key' }),
      }),
    );

    global.fetch = vi.fn().mockRejectedValue(new Error('network down'));
    expect(await EmailGatewayService.fetchAudiences('kit', encrypted, null, true)).toEqual([]);
  });

  it('dispatchLead decrypts key and handles unknown provider cleanly', async () => {
    const encrypted = encryptApiKey('flodesk_key');
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'sub_1' }),
    } as any);

    const okRes = await EmailGatewayService.dispatchLead({
      providerKey: 'flodesk',
      encryptedApiKey: encrypted,
      listId: 'seg_1',
      payload: { email: 'lead@example.com', firstName: 'Ada' },
    });
    expect(okRes).toEqual({ success: true, providerContactId: 'sub_1' });

    const badProvider = await EmailGatewayService.dispatchLead({
      providerKey: 'unknown' as any,
      encryptedApiKey: encrypted,
      listId: 'seg_1',
      payload: { email: 'lead@example.com' },
    });
    expect(badProvider.success).toBe(false);
    expect(badProvider.error).toBeTruthy();
  });
});
