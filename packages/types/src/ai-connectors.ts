export type AiProviderKey =
  | 'groq'
  | 'openai'
  | 'anthropic'
  | 'xai'
  | 'deepseek'
  | 'gemini'
  | 'openrouter'
  | 'mistral'
  | 'perplexity'
  | 'custom'
  | (string & {});

export type AiFallbackTier = 1 | 2 | 3;

export interface AiModelDescriptor {
  id: string;
  name: string;
  description?: string;
}

export interface AiConnectorDto {
  id: string;
  companyId: string;
  providerKey: AiProviderKey;
  name?: string | null;
  baseUrl?: string | null;
  isCustom?: boolean;
  maskedApiKey: string;
  organizationId?: string | null;
  modelId: string;
  fallbackTier: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaveAiConnectorDto {
  id?: string;
  providerKey: AiProviderKey;
  name?: string;
  baseUrl?: string;
  apiKey?: string;
  organizationId?: string;
  modelId: string;
  fallbackTier?: number;
  isActive?: boolean;
}

export interface TestAiConnectionDto {
  providerKey: AiProviderKey;
  baseUrl?: string;
  apiKey?: string;
  modelId: string;
  organizationId?: string;
}

export interface TestAiConnectionResult {
  success: boolean;
  latencyMs?: number;
  error?: string;
}

export interface AiPlaygroundRequestDto {
  providerKey: AiProviderKey;
  baseUrl?: string;
  modelId: string;
  apiKey?: string;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AiPlaygroundResponseDto {
  success: boolean;
  output?: string;
  latencyMs?: number;
  tokensUsed?: number;
  error?: string;
}

export interface AiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiCompletionRequest {
  messages: AiChatMessage[];
  temperature?: number;
  maxTokens?: number;
  overrideRouting?: boolean;
  overrideProviderKey?: AiProviderKey;
  overrideModelId?: string;
  fallbackProviderKey?: AiProviderKey;
  fallbackModelId?: string;
  isStructuredJson?: boolean;
  responseFormat?: string;
}

export interface AiCompletionResponse {
  text: string;
  content?: string;
  providerKey: AiProviderKey;
  modelId: string;
  wasFallback: boolean;
  fallbackFrom?: AiProviderKey;
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
}

export interface AiFallbackStrategyDto {
  circuitBreakerTimeout: number;
  bridgeMessage: string;
  targetStage?: string;
  targetTag?: string;
}

export interface AiTelemetrySummaryDto {
  totalInboundTokens: number;
  totalOutboundTokens: number;
  totalEstimatedCost: number;
  totalRequests: number;
  averageLatencyMs: number;
  providerStats: Array<{
    providerKey: AiProviderKey;
    totalRequests: number;
    errorRate: number;
    averageLatencyMs: number;
    estimatedCost: number;
  }>;
  recentFailovers: Array<{
    id: string;
    conversationId?: string;
    fromProvider: string;
    toProvider: string;
    toModel: string;
    status?: string;
    timestamp: string;
  }>;
}
