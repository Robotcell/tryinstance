import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateProfileScoringPromptDto {
  @IsNotEmpty({ message: 'profileScoringPrompt is required' })
  @IsString()
  profileScoringPrompt: string;
}
