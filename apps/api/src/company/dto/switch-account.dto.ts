import { IsNotEmpty, IsString } from 'class-validator';

export class SwitchAccountDto {
  @IsNotEmpty({ message: 'companyId is required' })
  @IsString()
  companyId: string;
}
