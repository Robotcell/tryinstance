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
  contactCaptureId?: string | null;
  audienceList?: { id: string; name: string; color?: string } | null;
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
  teammateNotes?: string;
  dealValue?: number | null;
  aiAgentConfig?: {
    selectedPipelineStages?: string[];
    automationName?: string;
    automationId?: string;
  } | null;
  pendingFollowUpsCount?: number;
  nextFollowUpAt?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SalesMessage {
  id: string;
  conversationId: string;
  instagramMsgId?: string | null;
  content: string;
  direction: 'INBOUND' | 'OUTBOUND';
  isFromAi: boolean;
  messageType?: 'TEXT' | 'MEDIA' | 'LINK' | 'AUDIO' | 'INTERNAL_NOTE' | 'REEL_SHARE' | string;
  mediaUrl?: string | null;
  sentAt: Date | string;
  readAt?: Date | string;
  seenAt?: Date | string;
  metadata?: Record<string, any>;
  engagementData?: {
    mediaUrl?: string;
    duration?: number;
    authorName?: string;
    authorType?: string;
    isWhisper?: boolean;
    isAudio?: boolean;
    reelUrl?: string;
    reelCover?: string;
    reelAuthor?: string;
    [key: string]: any;
  };
}

export interface PendingFollowUpItem {
  id: string;
  conversationId: string;
  followUpNumber: number;
  scheduledFor: string;
  message?: string | null;
  status: 'PENDING' | 'SENT' | 'CANCELLED';
  sentAt?: string | null;
}


