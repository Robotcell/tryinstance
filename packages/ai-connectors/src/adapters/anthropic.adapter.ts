import {
  AdapterExecuteParams,
  AdapterExecuteResult,
  AdapterTestParams,
  AiProviderAdapter,
} from './base';

export class AnthropicAdapter implements AiProviderAdapter {
  public readonly providerKey = 'anthropic';
  private readonly endpointUrl = 'https://api.anthropic.com/v1/messages';

  async testConnection(params: AdapterTestParams): Promise<{ success: boolean; latencyMs?: number; error?: string }> {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), params.timeoutMs || 8000);

      const response = await fetch(this.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': params.apiKey,
          'anthropic-version': '2023-06-01',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: params.modelId,
          max_tokens: 5,
          messages: [{ role: 'user', content: 'ping' }],
        }),
      });

      clearTimeout(timeoutId);
      const latencyMs = Date.now() - start;

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        let message = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const parsed = JSON.parse(errorBody);
          if (parsed?.error?.message) {
            message = parsed.error.message;
          }
        } catch {
          if (errorBody) message = errorBody.slice(0, 150);
        }
        return { success: false, latencyMs, error: message };
      }

      return { success: true, latencyMs };
    } catch (err: any) {
      const latencyMs = Date.now() - start;
      const isTimeout = err.name === 'AbortError' || err.message?.includes('aborted');
      return {
        success: false,
        latencyMs,
        error: isTimeout ? 'Connection timed out after 8 seconds' : err.message || 'Connection failed',
      };
    }
  }

  async executeCompletion(params: AdapterExecuteParams): Promise<AdapterExecuteResult> {
    const start = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), params.timeoutMs || 8000);

    // Extract system prompt from messages if present
    const systemMessage = params.messages.find((m) => m.role === 'system')?.content || '';
    const conversationMessages = params.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    // Ensure there's at least one message
    if (conversationMessages.length === 0) {
      conversationMessages.push({ role: 'user', content: 'Hello' });
    }

    try {
      const response = await fetch(this.endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': params.apiKey,
          'anthropic-version': '2023-06-01',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: params.modelId,
          max_tokens: params.maxTokens ?? 1024,
          temperature: params.temperature ?? 0.7,
          ...(systemMessage ? { system: systemMessage } : {}),
          messages: conversationMessages,
        }),
      });

      clearTimeout(timeoutId);
      const latencyMs = Date.now() - start;

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new Error(`[anthropic] HTTP ${response.status}: ${errText.slice(0, 200)}`);
      }

      const data = await response.json();
      const text = data?.content?.[0]?.text || '';
      const tokensUsed = (data?.usage?.input_tokens || 0) + (data?.usage?.output_tokens || 0);

      const inputTokens = data?.usage?.input_tokens;
      const outputTokens = data?.usage?.output_tokens;
      return { text, latencyMs, tokensUsed, inputTokens, outputTokens };
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError' || err.message?.includes('aborted')) {
        throw new Error(`[anthropic] Request timed out after ${params.timeoutMs || 8000}ms`);
      }
      throw err;
    }
  }
}
