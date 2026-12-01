import { IsString, IsUrl, IsOptional, IsArray, ArrayNotEmpty } from 'class-validator';

export class CreateWebhookDto {
  @IsUrl({ require_tld: false }, { message: 'Must be a valid HTTP or HTTPS URL' })
  url: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  events?: string[];
}
