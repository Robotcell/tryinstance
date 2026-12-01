import {
  EmailProviderKey,
  EmailRemoteList,
  EmailSubscriberPayload,
} from '@instance/types';

export interface AdapterCredentials {
  apiKey: string;
  apiEndpoint?: string | null;
}

export interface IEmailProviderAdapter {
  readonly providerKey: EmailProviderKey;

  testConnection(credentials: AdapterCredentials): Promise<{
    success: boolean;
    latencyMs?: number;
    error?: string;
  }>;

  getAudiences(credentials: AdapterCredentials): Promise<EmailRemoteList[]>;

  getTags?(credentials: AdapterCredentials): Promise<EmailRemoteList[]>;

  upsertSubscriber(
    credentials: AdapterCredentials,
    listId: string,
    payload: EmailSubscriberPayload,
    tagId?: string
  ): Promise<{
    success: boolean;
    providerContactId?: string;
    error?: string;
  }>;

  bulkUpsertSubscribers?(
    credentials: AdapterCredentials,
    listId: string,
    subscribers: EmailSubscriberPayload[],
    tagId?: string
  ): Promise<{
    total: number;
    succeeded: number;
    failed: number;
    errors?: string[];
  }>;
}
