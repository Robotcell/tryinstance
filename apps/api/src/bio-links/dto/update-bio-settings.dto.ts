import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateBioSettingsDto {
  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsString()
  coverType?: string;

  @IsOptional()
  @IsString()
  coverColor?: string;

  @IsOptional()
  @IsString()
  coverImage?: string;

  @IsOptional()
  @IsString()
  themePreset?: string;

  @IsOptional()
  themeConfig?: any;

  @IsOptional()
  leadCaptureConfig?: any;

  @IsOptional()
  contactCardConfig?: any;

  @IsOptional()
  sectionOrder?: any;

  @IsOptional()
  pixelConfig?: any;

  @IsOptional()
  mediaConfig?: any;

  @IsOptional()
  categoryTabs?: any;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsString()
  seoTitle?: string;

  @IsOptional()
  @IsString()
  seoDescription?: string;

  @IsOptional()
  @IsString()
  faqTitle?: string;

  @IsOptional()
  @IsString()
  faqSubtitle?: string;
}
