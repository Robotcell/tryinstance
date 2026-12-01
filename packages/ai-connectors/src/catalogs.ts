import { AiModelDescriptor, AiProviderKey } from '@instance/types';

export interface ProviderMeta {
  key: AiProviderKey;
  name: string;
  tagline: string;
  defaultModel: string;
  models: AiModelDescriptor[];
}

export const PROVIDER_CATALOGS: Record<string, ProviderMeta> = {
  groq: {
    key: 'groq',
    name: 'Groq',
    tagline: 'Ultra-low-latency LPU inference for instant replies',
    defaultModel: 'openai/gpt-oss-120b',
    models: [
      { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B' },
      { id: 'openai/gpt-oss-20b', name: 'GPT-OSS 20B' },
      { id: 'qwen/qwen3.8-27b', name: 'Qwen 3.8 27B' },
      { id: 'allam-2-7b', name: 'Allam 2 7B' },
    ],
  },
  openai: {
    // User-verified models (no live API key available)
    key: 'openai',
    name: 'OpenAI',
    tagline: 'Industry standard for complex reasoning and structured outputs',
    defaultModel: 'gpt-6-astra',
    models: [
      { id: 'gpt-6-astra', name: 'GPT-6 Astra' },
      { id: 'gpt-6.1-sol', name: 'GPT-6.1 Sol' },
      { id: 'gpt-6-luna', name: 'GPT-6 Luna' },
      { id: 'gpt-5.6-terra', name: 'GPT-5.6 Terra' },
      { id: 'gpt-4o', name: 'GPT-4o' },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
      { id: 'o3-mini', name: 'o3-mini' },
    ],
  },
  anthropic: {
    // User-verified models (no live API key available)
    key: 'anthropic',
    name: 'Anthropic',
    tagline: 'Nuanced, empathetic conversational AI',
    defaultModel: 'claude-fable-5-1',
    models: [
      { id: 'claude-fable-5-1', name: 'Claude Fable 5.1' },
      { id: 'claude-opus-5-5', name: 'Claude Opus 5.5' },
      { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5' },
      { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5' },
    ],
  },
  xai: {
    key: 'xai',
    name: 'xAI Grok',
    tagline: 'Witty, natural banter and engaging conversational AI',
    defaultModel: 'grok-4.7',
    models: [
      { id: 'grok-4.7', name: 'Grok 4.7' },
      { id: 'grok-build-0.1', name: 'Grok Build 0.1' },
      { id: 'grok-4.6', name: 'Grok 4.6' },
      { id: 'grok-4.5', name: 'Grok 4.5' },
      { id: 'grok-4.3', name: 'Grok 4.3' },
      { id: 'grok-4.20-multi-agent-0309', name: 'Grok 4.20 Multi-Agent Beta' },
      { id: 'grok-4.20-0309-reasoning', name: 'Grok 4.20 Reasoning' },
      { id: 'grok-4.20-0309-non-reasoning', name: 'Grok 4.20 Non-Reasoning' },
    ],
  },
  deepseek: {
    key: 'deepseek',
    name: 'DeepSeek',
    tagline: 'High-power reasoning at economical inference costs',
    defaultModel: 'deepseek-v4-pro',
    models: [
      { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro' },
      { id: 'deepseek-flash', name: 'DeepSeek Flash' },
    ],
  },
  gemini: {
    key: 'gemini',
    name: 'Google Gemini',
    tagline: 'Massive context windows and high-throughput conversational AI',
    defaultModel: 'gemini-2.5-flash',
    models: [
      { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
      { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
      { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite' },
      { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash Preview' },
      { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro Preview' },
      { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite' },
      { id: 'gemini-3.5-flash', name: 'Gemini 3.5 Flash' },
      { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash Lite' },
      { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash' },
      { id: 'gemini-3.7-flash', name: 'Gemini 3.7 Flash' },
      { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash' },
      { id: 'gemini-4-argon', name: 'Gemini 4 Argon' },
    ],
  },
  openrouter: {
    key: 'openrouter',
    name: 'OpenRouter',
    tagline: 'Unified gateway with access to hundreds of models',
    defaultModel: 'deepseek/deepseek-v4-pro',
    models: [
      { id: 'deepseek/deepseek-v4-pro', name: 'DeepSeek V4 Pro' },
      { id: 'deepseek/deepseek-v4-flash', name: 'DeepSeek V4 Flash' },
      { id: 'deepseek/deepseek-chat-v3.1', name: 'DeepSeek V3.1' },
      { id: 'deepseek/deepseek-r1-0528', name: 'DeepSeek R1' },
      { id: 'openai/gpt-oss-120b', name: 'OpenAI GPT-OSS 120B' },
      { id: 'openai/gpt-oss-20b', name: 'OpenAI GPT-OSS 20B' },
      { id: 'qwen/qwen3-coder', name: 'Qwen3 Coder 480B' },
      { id: 'qwen/qwen3-coder-flash', name: 'Qwen3 Coder Flash' },
      { id: 'qwen/qwen3.8-2.4t-a95b', name: 'Qwen 3.8 2.4T' },
      { id: 'qwen/qwen3.7-max', name: 'Qwen 3.7 Max' },
      { id: 'inception/mercury-3', name: 'Inception Mercury 3' },
      { id: 'reflection/beam-1.0-501b-a23b', name: 'Reflection Beam 501B' },
      { id: 'nvidia/switchyard', name: 'NVIDIA Switchyard' },
      { id: 'nvidia/nemotron-3-ultra-550b-a55b', name: 'NVIDIA Nemotron 3 Ultra' },
      { id: 'nvidia/nemotron-3.5-lightning', name: 'NVIDIA Nemotron 3.5 Lightning' },
      { id: 'moonshotai/kimi-k2', name: 'Kimi K2' },
      { id: 'moonshotai/kimi-k2-thinking', name: 'Kimi K2 Thinking' },
      { id: 'z-ai/glm-5.3-prime', name: 'GLM 5.3 Prime' },
      { id: 'z-ai/glm-5.3', name: 'GLM 5.3' },
      { id: 'minimax/minimax-m2.7', name: 'MiniMax M2.7' },
      { id: 'minimax/minimax-m1', name: 'MiniMax M1' },
      { id: 'cohere/command-a', name: 'Cohere Command A' },
      { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B' },
      { id: 'nousresearch/hermes-4-405b', name: 'Hermes 4 405B' },
      { id: 'writer/palmyra-x5', name: 'Palmyra X5' },
      { id: 'tencent/hy4-preview', name: 'Tencent Hy4' },
      { id: 'xiaomi/mimo-v2.5-pro', name: 'Xiaomi MiMo V2.5 Pro' },
      { id: 'openrouter/fusion', name: 'OpenRouter Fusion' },
      { id: 'perplexity/sonar-deep-research', name: 'Perplexity Sonar Deep Research' },
    ],
  },
  mistral: {
    key: 'mistral',
    name: 'Mistral AI',
    tagline: 'Privacy-compliant inference with exceptional multilingual agility',
    defaultModel: 'mistral-medium-latest',
    models: [
      { id: 'mistral-medium-latest', name: 'Mistral Medium 3.5' },
      { id: 'mistral-small-latest', name: 'Mistral Small' },
      { id: 'magistral-medium-latest', name: 'Magistral Medium' },
      { id: 'magistral-small-latest', name: 'Magistral Small' },
      { id: 'codestral-latest', name: 'Codestral' },
      { id: 'ministral-14b-latest', name: 'Ministral 14B' },
      { id: 'ministral-8b-latest', name: 'Ministral 8B' },
      { id: 'ministral-3b-latest', name: 'Ministral 3B' },
    ],
  },
  perplexity: {
    // User-verified models (no live API key available)
    key: 'perplexity',
    name: 'Perplexity AI',
    tagline: 'Web-grounded factual answers and real-time knowledge',
    defaultModel: 'sonar',
    models: [
      { id: 'sonar', name: 'Sonar' },
      { id: 'sonar-pro', name: 'Sonar Pro' },
      { id: 'sonar-reasoning', name: 'Sonar Reasoning' },
      { id: 'sonar-reasoning-pro', name: 'Sonar Reasoning Pro' },
    ],
  },
};

export function getProviderCatalog(providerKey: AiProviderKey): AiModelDescriptor[] {
  return PROVIDER_CATALOGS[providerKey]?.models || [];
}

export function isValidProviderKey(key: string): key is AiProviderKey {
  return key in PROVIDER_CATALOGS || key === 'custom' || key.startsWith('custom');
}
