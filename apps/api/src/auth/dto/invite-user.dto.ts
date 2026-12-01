import { IsEmail, IsOptional, IsString, IsIn } from 'class-validator';

export class InviteUserDto {
  @IsEmail({}, { message: 'A valid email address is required' })
  email: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn(['ADMIN', 'MAINTAINER', 'VIEWER'], { message: 'Role must be ADMIN, MAINTAINER, or VIEWER' })
  role?: 'ADMIN' | 'MAINTAINER' | 'VIEWER' = 'VIEWER';
}
