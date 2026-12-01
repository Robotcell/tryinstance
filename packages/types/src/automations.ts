export enum AutomationNodeType {
  // Triggers
  TRIGGER_DM = 'TRIGGER_DM',
  TRIGGER_COMMENT = 'TRIGGER_COMMENT',
  TRIGGER_STORY = 'TRIGGER_STORY',
  TRIGGER_FOLLOWER = 'TRIGGER_FOLLOWER',

  // Actions
  ACTION_SEND_DM = 'ACTION_SEND_DM',
  ACTION_REPLY_DM = 'ACTION_REPLY_DM',
  ACTION_REPLY_COMMENT = 'ACTION_REPLY_COMMENT',
  ACTION_WAIT = 'ACTION_WAIT',
  ACTION_WAIT_FOR_REPLY = 'ACTION_WAIT_FOR_REPLY',
  ACTION_CONDITION = 'ACTION_CONDITION',
  ACTION_SET_VARIABLE = 'ACTION_SET_VARIABLE',
  ACTION_PROFILE_SCORING = 'ACTION_PROFILE_SCORING',
  ACTION_AI_AGENT = 'ACTION_AI_AGENT',

  // Flow control
  FLOW_SPLIT = 'FLOW_SPLIT',
  FLOW_RANDOM = 'FLOW_RANDOM',
  FLOW_END = 'FLOW_END',
}

export interface NodeConfig {
  [key: string]: any;
}

export interface AutomationNode {
  id: string;
  type: AutomationNodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    config?: NodeConfig;
  };
}

export interface AiAgentAssetItem {
  id?: string;
  url: string;
  name?: string;
  title?: string;
  description?: string;
  type?: 'image' | 'pdf' | 'link' | 'audio';
}

export interface AiAgentBookingLink {
  id: string;
  title: string;
  url: string;
  description: string;
}

export interface AiAgentPaymentLink {
  id: string;
  title: string;
  url: string;
  description: string;
}

export interface AiAgentCustomAsset {
  id: string;
  title: string;
  url: string;
  description: string;
}

export interface AiAgentVideoAsset {
  id?: string;
  title?: string;
  url: string;
  description?: string;
}

export interface AiAgentImageAsset {
  id?: string;
  title?: string;
  name?: string;
  url: string;
  description?: string;
}

export interface AiAgentVoiceAsset {
  id?: string;
  title?: string;
  name?: string;
  url: string;
  description?: string;
}

export interface AiAgentTestimonialAsset {
  id?: string;
  title?: string;
  author?: string;
  name?: string;
  url: string;
  description?: string;
  type?: 'image' | 'pdf' | 'link';
}

export interface AiAgentAssetsConfig {
  videoUrl?: string;
  videoDescription?: string;
  video?: { url: string; description?: string };
  videos?: AiAgentVideoAsset[];
  images?: AiAgentImageAsset[];
  imagesDescription?: string;
  voiceNotes?: AiAgentVoiceAsset[];
  voiceDescription?: string;
  testimonials?: AiAgentTestimonialAsset[];
  testimonialsDescription?: string;
  bookingLinks?: AiAgentBookingLink[];
  bookingCalendars?: AiAgentBookingLink[];
  paymentLinks?: AiAgentPaymentLink[];
  checkoutLinks?: AiAgentPaymentLink[];
  customAssets?: AiAgentCustomAsset[];
}

export interface AiAgentProfileContextFields {
  username?: boolean;
  fullName?: boolean;
  bio?: boolean;
  website?: boolean;
  followerCount?: boolean;
  accountType?: boolean;
}

export interface AiAgentCrmSyncConfig {
  enableTags?: boolean;
  autoTagMode?: boolean;
  selectedTags?: string[];
  enablePipeline?: boolean;
  autoPipelineMode?: boolean;
  selectedStages?: string[];
}

export interface AiAgentFollowUpItem {
  id?: string;
  delayHours: number;
  mode: 'auto' | 'custom';
  message?: string;
  guidance?: string;
}

export interface AiAgentFollowUpsConfig {
  enabled?: boolean;
  items?: AiAgentFollowUpItem[];
}

export interface AiAgentSafetyCapConfig {
  enabled?: boolean;
  maxMessages?: number;
}

export interface AiAgentNodeConfig {
  nodePrompt?: string;
  prompt?: string;
  profileContextEnabled?: boolean;
  profileContextFields?: AiAgentProfileContextFields;
  assets?: AiAgentAssetsConfig;
  crmSync?: AiAgentCrmSyncConfig;
  followUps?: AiAgentFollowUpsConfig;
  safetyCap?: AiAgentSafetyCapConfig;
  contactCapture?: 'both' | 'email' | 'phone' | 'off';
  replyDelaySeconds?: number;
  freebieEnabled?: boolean;
  freebieLink?: string;
  freebieDescription?: string;
}

export interface AiAgentConversationConfig extends AiAgentNodeConfig {
  automationId?: string;
  nodeId?: string;
}

export interface DmCarouselButton {
  type: 'reply' | 'link';
  title: string;
  url?: string;
}

export interface DmCarouselCard {
  id: string;
  imageUrl: string;
  title: string;
  subtitle?: string;
  buttons: DmCarouselButton[];
}

export interface DmNodeConfig extends NodeConfig {
  messageFormat?: 'text' | 'carousel';
  message?: string;
  mediaUrl?: string;
  mediaType?: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE';
  buttons?: Array<{ type: 'reply' | 'link'; title: string; url?: string }>;
  carouselCards?: DmCarouselCard[];
  waitForReplyAfterSend?: boolean;
  buttonPaths?: Record<string, string>;
  defaultPath?: string;
}


