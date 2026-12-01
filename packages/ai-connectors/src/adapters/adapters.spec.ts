import { describe, it, expect, afterEach } from 'vitest';
import { getProviderAdapter, normalizeChatCompletionsUrl } from './index';
import { AnthropicAdapter } from './anthropic.adapter';
import { OpenAiCompatibleAdapter } from './openai-compatible.adapter';

describe('ai-connectors adapters & SSRF guard', () => {
  const origEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('normalizes chat/completions suffix', () => {
    expect(normalizeChatCompletionsUrl('https://api.example.com/v1/')).toBe(
      'https://api.example.com/v1/chat/completions',
    );
    expect(normalizeChatCompletionsUrl('https://api.example.com/v1/chat/completions')).toBe(
      'https://api.example.com/v1/chat/completions',
    );
  });

  it('blocks private/localhost URLs in production', () => {
    process.env.NODE_ENV = 'production';
    expect(() => normalizeChatCompletionsUrl('http://localhost:8080/v1')).toThrow(/not permitted/);
    expect(() => normalizeChatCompletionsUrl('http://127.0.0.1:8080/v1')).toThrow(/not permitted/);
    expect(() => normalizeChatCompletionsUrl('http://10.0.0.5/v1')).toThrow(/not permitted/);
    expect(() => normalizeChatCompletionsUrl('http://192.168.1.1/v1')).toThrow(/not permitted/);
    expect(() => normalizeChatCompletionsUrl('http://169.254.169.254/latest')).toThrow(/not permitted/);
    expect(() => normalizeChatCompletionsUrl('http://ollama.internal/v1')).toThrow(/not permitted/);
  });

  it('selects correct adapter by provider key and requires baseUrl for custom', () => {
    expect(getProviderAdapter('anthropic')).toBeInstanceOf(AnthropicAdapter);
    expect(getProviderAdapter('groq')).toBeInstanceOf(OpenAiCompatibleAdapter);
    expect(() => getProviderAdapter('custom')).toThrow(/requires a valid baseUrl/);
    expect(() => getProviderAdapter('nonexistent' as any)).toThrow(/Unsupported AI provider key/);
  });
});
