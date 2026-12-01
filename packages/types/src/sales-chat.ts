export type FunnelStage = string;

export interface ConversationContext {
  previousMessages?: string[];
  userProfile?: {
    interests?: string[];
    painPoints?: string[];
    budget?: string;
    timeline?: string;
  };
  variables?: Record<string, any>;
}

export interface OriginAutomationInfo {
  automationId: string;
  automationName: string;
  folderName?: string | null;
  folderColor?: string | null;
}

export interface AssignedTeammate {
  id: string;
  name: string | null;
  email: string;
  role?: string;
}

export interface SalesConversation {
  id: string;
  instagramUserId: string;
  profileId?: string;
  username: string;
  fullName?: string | null;
  profilePictureUrl?: string | null;
  biography?: string | null;
  website?: string | null;
  followersCount?: number | null;
  accountType?: string | null;
  isVerified?: boolean;
  qualificationScore: number;
  isQualified: boolean;
  status?: string;
  currentFunnelStage?: string;
  tags: string[];
  unreadCount?: number;
  isUnread?: boolean;
  emails?: string[];
  phoneNumbers?: string[];
  originAutomation?: OriginAutomationInfo | null;
  lastMessageAt: Date | string;
  isAiActive: boolean;
  assignedToUserId?: string | null;
  assignedTo?: AssignedTeammate | null;
  assignedAt?: Date | string | null;
  archivedAt?: Date | string | null;
  conversationContext?: ConversationContext;
  qualification?: {
    summary: string | null;
    factors: Record<string, any> | null;
    qualifiedAt: Date | null;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SalesMessage {
  id: string;
  conversationId: string;
  content: string;
  direction: 'INBOUND' | 'OUTBOUND';
  isFromAi: boolean;
  messageType?: 'TEXT' | 'MEDIA' | 'LINK' | string;
  sentAt: Date | string;
  readAt?: Date | string;
  metadata?: Record<string, any>;
}
