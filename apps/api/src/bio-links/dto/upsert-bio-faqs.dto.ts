import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class BioFaqInputDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  question!: string;

  @IsString()
  answer!: string;

  @IsNumber()
  order!: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpsertBioFaqsDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BioFaqInputDto)
  faqs!: BioFaqInputDto[];
}
