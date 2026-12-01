import { IsString, IsNotEmpty, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { AiProviderKey } from '@instance/types';

export class SaveAiConnectorDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsNotEmpty()
  providerKey: AiProviderKey;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  baseUrl?: string;

  @IsString()
  @IsOptional()
  apiKey?: string;

  @IsString()
  @IsOptional()
  organizationId?: string;

  @IsString()
  @IsNotEmpty()
  modelId: string;

  @IsNumber()
  @IsOptional()
  fallbackTier?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class TestAiConnectionDto {
  @IsString()
  @IsNotEmpty()
  providerKey: AiProviderKey;

  @IsString()
  @IsOptional()
  baseUrl?: string;

  @IsString()
  @IsOptional()
  apiKey?: string;

  @IsString()
  @IsNotEmpty()
  modelId: string;

  @IsString()
  @IsOptional()
  organizationId?: string;
}

export class AiPlaygroundRequestDto {
  @IsString()
  @IsNotEmpty()
  providerKey: AiProviderKey;

  @IsString()
  @IsOptional()
  baseUrl?: string;

  @IsString()
  @IsNotEmpty()
  modelId: string;

  @IsString()
  @IsOptional()
  apiKey?: string;

  @IsString()
  @IsNotEmpty()
  prompt: string;

  @IsString()
  @IsOptional()
  systemPrompt?: string;

  @IsNumber()
  @IsOptional()
  temperature?: number;

  @IsNumber()
  @IsOptional()
  maxTokens?: number;
}

export class SaveFallbackStrategyDto {
  @IsNumber()
  @IsOptional()
  circuitBreakerTimeout?: number;

  @IsString()
  @IsOptional()
  bridgeMessage?: string;

  @IsString()
  @IsOptional()
  targetStage?: string;

  @IsString()
  @IsOptional()
  targetTag?: string;
}
