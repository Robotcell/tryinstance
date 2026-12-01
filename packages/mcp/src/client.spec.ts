import { describe, it, expect, vi, afterEach } from 'vitest';
import { InstanceClient } from './client';

describe('InstanceClient', () => {
  const origFetch = global.fetch;

  afterEach(() => {
    global.fetch = origFetch;
    vi.restoreAllMocks();
  });

  it('sends X-API-Key header and skips empty/undefined query params', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [] }),
    } as any);

    const client = new InstanceClient({ baseUrl: 'https://api.example.com/', apiKey: 'inst_live_abc' });
    await client.listContacts({ page: 2, search: 'alice', status: '', tag: undefined });

    const [url, init] = (global.fetch as any).mock.calls[0];
    expect(url).toBe('https://api.example.com/api/v1/contacts?page=2&search=alice');
    expect(init.headers['X-API-Key']).toBe('inst_live_abc');
  });

  it('URL-encodes tag names on deleteTag', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ deleted: true }),
    } as any);

    const client = new InstanceClient({ baseUrl: 'https://api.example.com', apiKey: 'inst_live_abc' });
    await client.deleteTag('hot lead/2026');

    expect((global.fetch as any).mock.calls[0][0]).toBe(
      'https://api.example.com/api/v1/tags/hot%20lead%2F2026',
    );
  });

  it('throws descriptive errors for 404 and non-OK JSON responses', async () => {
    const client = new InstanceClient({ baseUrl: 'https://api.example.com', apiKey: 'inst_live_abc' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({}),
    } as any);
    await expect(client.getWorkspaceInfo()).rejects.toThrow(/Feature Unavailable/);

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ message: 'Invalid API key' }),
    } as any);
    await expect(client.getWorkspaceInfo()).rejects.toThrow(/\[Instance API Error 403\] Invalid API key/);
  });
});
