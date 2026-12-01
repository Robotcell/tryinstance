import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SocialButtonInputDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  platform!: string;

  @IsString()
  value!: string;

  @IsNumber()
  order!: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpsertSocialButtonsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SocialButtonInputDto)
  buttons!: SocialButtonInputDto[];
}
