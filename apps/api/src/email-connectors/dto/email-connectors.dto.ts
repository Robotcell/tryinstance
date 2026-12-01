import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { EmailProviderKey } from '@instance/types';

export class SaveEmailConnectorDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsNotEmpty()
  providerKey: EmailProviderKey;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  apiKey?: string;

  @IsString()
  @IsOptional()
  apiEndpoint?: string;

  @IsString()
  @IsOptional()
  defaultListId?: string;

  @IsString()
  @IsOptional()
  defaultTag?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class TestEmailConnectionDto {
  @IsString()
  @IsNotEmpty()
  providerKey: EmailProviderKey;

  @IsString()
  @IsOptional()
  apiKey?: string;

  @IsString()
  @IsOptional()
  apiEndpoint?: string;
}

export class SendTestLeadDto {
  @IsString()
  @IsOptional()
  connectorId?: string;

  @IsString()
  @IsOptional()
  providerKey?: EmailProviderKey;

  @IsString()
  @IsOptional()
  apiKey?: string;

  @IsString()
  @IsOptional()
  apiEndpoint?: string;

  @IsString()
  @IsOptional()
  targetListId?: string;

  @IsString()
  @IsOptional()
  targetTag?: string;

  @IsString()
  @IsNotEmpty()
  testEmail: string;
}

export class BulkExportContactsDto {
  @IsString()
  @IsNotEmpty()
  connectorId: string;

  @IsString()
  @IsOptional()
  targetListId?: string;

  @IsString()
  @IsOptional()
  targetTag?: string;

  @IsNotEmpty()
  contacts: Array<{
    email: string;
    phone?: string;
    username?: string;
    firstName?: string;
    lastName?: string;
  }>;
}

