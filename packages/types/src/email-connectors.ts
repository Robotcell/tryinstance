export type EmailProviderKey =
  | 'klaviyo'
  | 'mailchimp'
  | 'kit'
  | 'flodesk'
  | 'activecampaign'
  | (string & {});

export interface EmailRemoteList {
  id: string;
  name: string;
  type?: 'list' | 'tag' | 'segment';
  memberCount?: number;
}

export interface EmailSubscriberPayload {
  email: string;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  tags?: string[];
  customFields?: Record<string, any>;
}

export interface EmailConnectorDto {
  id: string;
  companyId: string;
  providerKey: EmailProviderKey;
  name?: string | null;
  maskedApiKey: string;
  apiEndpoint?: string | null;
  defaultListId?: string | null;
  defaultTag?: string | null;
  isActive: boolean;
  isDefault: boolean;
  lastPingAt?: string | null;
  lastPingStatus?: string | null;
  lastError?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SaveEmailConnectorDto {
  id?: string;
  providerKey: EmailProviderKey;
  name?: string;
  apiKey?: string;
  apiEndpoint?: string;
  defaultListId?: string;
  defaultTag?: string;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface TestEmailConnectionDto {
  providerKey: EmailProviderKey;
  apiKey?: string;
  apiEndpoint?: string;
}

export interface TestEmailConnectionResult {
  success: boolean;
  latencyMs?: number;
  error?: string;
}

export interface SendTestLeadDto {
  connectorId?: string;
  providerKey?: EmailProviderKey;
  apiKey?: string;
  apiEndpoint?: string;
  targetListId: string;
  targetTag?: string;
  testEmail: string;
}

export interface SendTestLeadResult {
  success: boolean;
  providerContactId?: string;
  error?: string;
}

export interface EmailSyncLogDto {
  id: string;
  connectorId: string;
  contactCaptureId?: string | null;
  bioLeadId?: string | null;
  email: string;
  providerContactId?: string | null;
  status: 'SUCCESS' | 'FAILED';
  errorMessage?: string | null;
  source?: string | null;
  syncedAt: string;
}
