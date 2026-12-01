import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AiGatewayService } from './gateway';
import { encryptApiKey } from './crypto';

describe('AiGatewayService.dispatchWithFallback', () => {
  const origEnv = { ...process.env };
  const origFetch = global.fetch;

  beforeEach(() => {
    process.env.NEXTAUTH_SECRET = 'test-ai-gateway-secret-12345678';
  });

  afterEach(() => {
    process.env = { ...origEnv };
    global.fetch = origFetch;
    vi.restoreAllMocks();
  });

  it('cascades from failing Tier 1 to succeeding Tier 2 and masks PII in outbound messages', async () => {
    const encrypted1 = encryptApiKey('key_1');
    const encrypted2 = encryptApiKey('key_2');

    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        text: async () => 'upstream overloaded',
      } as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: '**Hey** check out our offer!' } }],
          usage: { total_tokens: 20 },
        }),
      } as any);

    const res = await AiGatewayService.dispatchWithFallback({
      connectors: [
        { providerKey: 'openai', encryptedApiKey: encrypted2, modelId: 'gpt-4o-mini', fallbackTier: 2, isActive: true },
        { providerKey: 'groq', encryptedApiKey: encrypted1, modelId: 'llama-3.3-70b', fallbackTier: 1, isActive: true },
      ],
      request: {
        messages: [{ role: 'user', content: 'My SSN is 123-45-6789' }],
      },
    });

    expect(res.providerKey).toBe('openai');
    expect(res.wasFallback).toBe(true);
    expect(res.fallbackFrom).toBe('groq');
    expect(res.text).toBe('Hey check out our offer!');

    // Verify PII was masked before sending to provider
    const firstBody = JSON.parse((global.fetch as any).mock.calls[0][1].body);
    expect(firstBody.messages[0].content).toContain('[REDACTED_SSN]');
    expect(firstBody.messages[0].content).not.toContain('123-45-6789');
  });

  it('preserves JSON output when isStructuredJson is true', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: '{"score":90,"reason":"**strong**"}' } }],
      }),
    } as any);

    const res = await AiGatewayService.dispatchWithFallback({
      connectors: [],
      systemFallbackKey: 'sys_groq_key',
      request: {
        isStructuredJson: true,
        messages: [{ role: 'user', content: 'score this' }],
      },
    });

    expect(res.text).toBe('{"score":90,"reason":"**strong**"}');
  });

  it('invokes onFullChainFailure and throws when all tiers fail', async () => {
    const onFullChainFailure = vi.fn().mockRejectedValue(new Error('handoff error swallowed'));
    global.fetch = vi.fn().mockRejectedValue(new Error('network timeout'));

    await expect(
      AiGatewayService.dispatchWithFallback({
        connectors: [],
        systemFallbackKey: 'sys_groq_key',
        request: { messages: [{ role: 'user', content: 'hi' }] },
        onFullChainFailure,
      }),
    ).rejects.toThrow(/All configured AI providers failed/);

    expect(onFullChainFailure).toHaveBeenCalledTimes(1);
  });

  it('throws when no active connectors and no systemFallbackKey exist', async () => {
    await expect(
      AiGatewayService.dispatchWithFallback({
        connectors: [{ providerKey: 'groq', encryptedApiKey: 'bad:key:data', modelId: 'm', fallbackTier: 1, isActive: true }],
        request: { messages: [{ role: 'user', content: 'hi' }] },
      }),
    ).rejects.toThrow(/No active AI providers configured/);
  });
});
