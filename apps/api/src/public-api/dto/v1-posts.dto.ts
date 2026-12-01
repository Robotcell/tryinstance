import { IsNotEmpty, IsString, IsArray, IsOptional, IsIn, IsDateString } from 'class-validator';

export class V1SchedulePostDto {
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  mediaUrls!: string[];

  @IsNotEmpty()
  @IsString()
  caption!: string;

  @IsNotEmpty()
  @IsDateString()
  scheduledAt!: string;

  @IsOptional()
  @IsIn(['IMAGE', 'REEL', 'CAROUSEL', 'STORY'])
  mediaType?: 'IMAGE' | 'REEL' | 'CAROUSEL' | 'STORY' = 'IMAGE';

  @IsOptional()
  @IsString()
  accountId?: string;
}

export class V1QueryPostsDto {
  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @IsIn(['SCHEDULED', 'PUBLISHED', 'FAILED', 'ALL'])
  status?: string;

  @IsOptional()
  @IsString()
  accountId?: string;
}
