import {
  IsString,
  IsOptional,
  IsBoolean,
  IsIn,
  IsNumber,
  Min,
  Max,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';

export class SalesChatConversationsQueryDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  @IsIn(['all', 'qualified', 'unqualified'])
  filter?: 'all' | 'qualified' | 'unqualified' = 'all';

  @IsOptional()
  @IsString()
  @IsIn(['all', 'ai', 'human'])
  custody?: 'all' | 'ai' | 'human';

  @IsOptional()
  @IsString()
  stage?: string;

  @IsOptional()
  @IsString()
  tag?: string;

  @IsOptional()
  @IsString()
  @IsIn(['latest', 'followup_due', 'oldest'])
  sortBy?: 'latest' | 'followup_due' | 'oldest';

  @IsOptional()
  @IsString()
  assignee?: string;

  @IsOptional()
  @IsString()
  @IsIn(['true', 'false'])
  archived?: 'true' | 'false';
}

export class SalesChatMessagesQueryDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 50;

  @IsOptional()
  @IsString()
  before?: string;
}

export class SendSalesChatMessageDto {
  @IsString()
  conversationId: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  mediaUrl?: string;

  @IsOptional()
  @IsString()
  messageType?: string;
}

export class SuggestReplyDto {
  @IsString()
  conversationId: string;
}

export class CloseDealDto {
  @IsString()
  conversationId: string;

  @IsNumber()
  dealValue: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateTeammateNotesDto {
  @IsString()
  conversationId: string;

  @IsString()
  notes: string;
}

export class StoreHumanFollowUpDto {
  @IsString()
  conversationId: string;

  @IsString()
  message: string;
}

export class SalesChatTagsQueryDto {
  @IsString()
  conversationId: string;
}

export class UpdateSalesChatTagDto {
  @IsString()
  conversationId: string;

  @IsIn(['add', 'remove'])
  action: 'add' | 'remove';

  @IsString()
  tag: string;
}

export class ToggleAiDto {
  @IsString()
  conversationId: string;

  @IsBoolean()
  enabled: boolean;
}

export class UpdateSalesChatStatusDto {
  @IsString()
  conversationId: string;

  @IsString()
  status: string;
}

export class WhisperNoteDto {
  @IsString()
  conversationId: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  authorName?: string;
}

export class SelfReflectionDto {
  @IsString()
  conversationId: string;
}

export class AssignConversationDto {
  @IsString()
  conversationId: string;

  @IsOptional()
  @IsString()
  assignedToUserId?: string | null;
}

export class ArchiveConversationDto {
  @IsString()
  conversationId: string;

  @IsBoolean()
  archived: boolean;
}

export class BulkConversationsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsString({ each: true })
  conversationIds: string[];

  @IsIn(['assign', 'archive', 'unarchive'])
  action: 'assign' | 'archive' | 'unarchive';

  @IsOptional()
  @IsString()
  assignedToUserId?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  assignedToUserIds?: string[];
}


