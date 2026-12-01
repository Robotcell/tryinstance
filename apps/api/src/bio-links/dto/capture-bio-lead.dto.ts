import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CaptureBioLeadDto {
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  tag?: string;
}
