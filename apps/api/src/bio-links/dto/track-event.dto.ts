import { IsString, IsOptional, IsIn } from 'class-validator';

export class TrackBioEventDto {
  @IsString()
  slug!: string;

  @IsString()
  @IsIn(['view', 'click'])
  type!: string;

  @IsOptional()
  @IsString()
  linkId?: string;

  @IsOptional()
  @IsString()
  platform?: string;

  @IsOptional()
  @IsString()
  targetUrl?: string;

  @IsOptional()
  @IsString()
  referrer?: string;

  @IsOptional()
  @IsString()
  deviceType?: string;
}
