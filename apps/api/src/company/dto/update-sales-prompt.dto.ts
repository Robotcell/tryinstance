import { IsOptional, IsString, IsNotEmpty, IsBoolean } from 'class-validator';

export class UpdateSalesPromptDto {
  @IsOptional() @IsString() salesPrompt?: string;
  @IsOptional() @IsString() prompt?: string;
  @IsOptional() @IsString() customSalesPrompt?: string;
  @IsOptional() @IsBoolean() autoAiForNewLeads?: boolean;
  @IsOptional() personality?: any;
  @IsOptional() stagePrompts?: any;
  @IsOptional() profileContext?: any;
  @IsOptional() masterAssets?: any;
  @IsOptional() followUpSequence?: any;
  @IsOptional() safetyMessageCap?: number;
  @IsOptional() contactCapturePolicy?: string;
  @IsOptional() @IsString() targetAudienceListId?: string;
  @IsOptional() @IsString() emailConnectorId?: string;
  @IsOptional() @IsString() targetProviderListId?: string;
  @IsOptional() exitIntent?: any;
  @IsOptional() vipEscalation?: any;
  @IsOptional() objectionPlaybook?: any;
  @IsOptional() fallbackStrategy?: any;
}

export class SimulateSalesPromptDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  draftSettings?: any;

  @IsOptional()
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}
