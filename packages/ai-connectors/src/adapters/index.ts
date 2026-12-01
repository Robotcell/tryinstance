import { AiProviderKey } from '@instance/types';
import { AiProviderAdapter } from './base';
import { AnthropicAdapter } from './anthropic.adapter';
import { OpenAiCompatibleAdapter } from './openai-compatible.adapter';

export * from './base';
export * from './anthropic.adapter';
export * from './openai-compatible.adapter';

const PROVIDER_ENDPOINTS: Record<string, { url: string; headers?: Record<string, string> }> = {
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
  },
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
  },
  xai: {
    url: 'https://api.x.ai/v1/chat/completions',
  },
  deepseek: {
    url: 'https://api.deepseek.com/chat/completions',
  },
  gemini: {
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
  },
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    headers: {
      'HTTP-Referer': 'https://tryinstance.vercel.app',
      'X-Title': 'Instance Sales AI',
    },
  },
  mistral: {
    url: 'https://api.mistral.ai/v1/chat/completions',
  },
  perplexity: {
    url: 'https://api.perplexity.ai/chat/completions',
  },
};

export function normalizeChatCompletionsUrl(baseUrl: string): string {
  const trimmed = (baseUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error('Base URL cannot be empty.');
  }

  // SSRF guard in non-development environments
  if (process.env.NODE_ENV === 'production') {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host === '169.254.169.254' ||
        host.endsWith('.internal') ||
        host.endsWith('.local')
      ) {
        throw new Error('Private, localhost, and loopback IP addresses are not permitted as custom endpoints.');
      }
    } catch (e: any) {
      if (e.message.includes('not permitted')) throw e;
      // if URL parsing fails, continue to string normalization
    }
  }

  if (trimmed.endsWith('/chat/completions')) {
    return trimmed;
  }
  return `${trimmed}/chat/completions`;
}

export function getProviderAdapter(key: AiProviderKey, customBaseUrl?: string | null): AiProviderAdapter {
  if (customBaseUrl || key === 'custom' || key.startsWith('custom')) {
    if (!customBaseUrl) {
      throw new Error(`Custom AI provider (${key}) requires a valid baseUrl.`);
    }
    return new OpenAiCompatibleAdapter(key, normalizeChatCompletionsUrl(customBaseUrl));
  }

  if (key === 'anthropic') {
    return new AnthropicAdapter();
  }

  const endpointConfig = PROVIDER_ENDPOINTS[key];
  if (!endpointConfig) {
    throw new Error(`Unsupported AI provider key: ${key}`);
  }

  return new OpenAiCompatibleAdapter(key, endpointConfig.url, endpointConfig.headers);
}
