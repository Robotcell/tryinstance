import { describe, it, expect, vi, afterEach } from 'vitest';
import { ActiveCampaignAdapter } from './activecampaign.adapter';
import { KlaviyoAdapter } from './klaviyo.adapter';
import { MailchimpAdapter } from './mailchimp.adapter';
import { KitAdapter } from './kit.adapter';
import { FlodeskAdapter } from './flodesk.adapter';

describe('Email provider adapters', () => {
  const origFetch = global.fetch;

  afterEach(() => {
    global.fetch = origFetch;
    vi.restoreAllMocks();
  });

  it('ActiveCampaignAdapter guards against non-numeric stringid and list subscribe failure', async () => {
    const adapter = new ActiveCampaignAdapter();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ lists: [{ id: 1, name: 'Main', stringid: 'main-slug' }] }),
    } as any);

    const audiences = await adapter.getAudiences({ apiKey: 'ac_key', apiEndpoint: 'https://acme.api-us1.com/' });
    expect(audiences[0].memberCount).toBe(0);

    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ contact: { id: '42' } }) } as any)
      .mockResolvedValueOnce({ ok: false, status: 422, text: async () => 'invalid list' } as any);

    const sub = await adapter.upsertSubscriber(
      { apiKey: 'ac_key', apiEndpoint: 'https://acme.api-us1.com' },
      '99',
      { email: 'a@b.com' },
    );
    expect(sub.success).toBe(false);
    expect(sub.error).toContain('422');
  });

  it('KlaviyoAdapter returns failure when list relationship call fails', async () => {
    const adapter = new KlaviyoAdapter();
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { id: 'prof_1' } }) } as any)
      .mockResolvedValueOnce({ ok: false, text: async () => 'list not found' } as any);

    const res = await adapter.upsertSubscriber({ apiKey: 'pk_123' }, 'list_1', { email: 'a@b.com' });
    expect(res.success).toBe(false);
    expect(res.error).toContain('Klaviyo list');
  });

  it('MailchimpAdapter extracts datacenter and hashes normalized email', async () => {
    const adapter = new MailchimpAdapter();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'mc_1' }),
    } as any);

    const res = await adapter.upsertSubscriber({ apiKey: 'abc-us19' }, 'aud_1', {
      email: '  User@Example.com ',
      firstName: 'User',
    });
    expect(res.success).toBe(true);
    const [url, init] = (global.fetch as any).mock.calls[0];
    expect(url).toMatch(/^https:\/\/us19\.api\.mailchimp\.com\/3\.0\/lists\/aud_1\/members\/[a-f0-9]{32}$/);
    expect(init.method).toBe('PUT');
  });

  it('KitAdapter uses tag endpoint when listId is provided and general endpoint otherwise', async () => {
    const adapter = new KitAdapter();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ subscriber: { id: 7 } }),
    } as any);

    await adapter.upsertSubscriber({ apiKey: 'kit_1' }, 'tag_5', { email: 'a@b.com' });
    expect((global.fetch as any).mock.calls[0][0]).toBe('https://api.kit.com/v4/tags/tag_5/subscribers');

    await adapter.upsertSubscriber({ apiKey: 'kit_1' }, '', { email: 'a@b.com' });
    expect((global.fetch as any).mock.calls[1][0]).toBe('https://api.kit.com/v4/subscribers');
  });

  it('FlodeskAdapter sends Basic auth and segment_ids', async () => {
    const adapter = new FlodeskAdapter();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'fd_1' }),
    } as any);

    const res = await adapter.upsertSubscriber({ apiKey: 'fd_key' }, 'seg_1', { email: 'a@b.com' });
    expect(res).toEqual({ success: true, providerContactId: 'fd_1' });
    const [, init] = (global.fetch as any).mock.calls[0];
    expect(init.headers.Authorization).toBe(`Basic ${Buffer.from('fd_key:').toString('base64')}`);
  });
});
