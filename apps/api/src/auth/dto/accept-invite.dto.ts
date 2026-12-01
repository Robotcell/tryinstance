import { IsString, IsNotEmpty } from 'class-validator';

export class AcceptInviteDto {
  @IsString()
  @IsNotEmpty({ message: 'Invitation token is required' })
  token: string;
}
