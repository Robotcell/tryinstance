import { AiChatMessage, AiProviderKey } from '@instance/types';

export interface AdapterExecuteParams {
  apiKey: string;
  modelId: string;
  organizationId?: string;
  messages: AiChatMessage[];
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface AdapterTestParams {
  apiKey: string;
  modelId: string;
  organizationId?: string;
  timeoutMs?: number;
}

export interface AdapterExecuteResult {
  text: string;
  latencyMs: number;
  tokensUsed?: number;
  inputTokens?: number;
  outputTokens?: number;
}

export interface AiProviderAdapter {
  providerKey: AiProviderKey;
  testConnection(params: AdapterTestParams): Promise<{ success: boolean; latencyMs?: number; error?: string }>;
  executeCompletion(params: AdapterExecuteParams): Promise<AdapterExecuteResult>;
}
