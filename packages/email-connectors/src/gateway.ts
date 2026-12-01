import {
  EmailProviderKey,
  EmailRemoteList,
  EmailSubscriberPayload,
} from '@instance/types';
import { getEmailProviderAdapter } from './adapters';
import { decryptApiKey } from './crypto';

export interface DispatchLeadOptions {
  providerKey: EmailProviderKey;
  encryptedApiKey: string;
  apiEndpoint?: string | null;
  listId: string;
  tagId?: string;
  payload: EmailSubscriberPayload;
}

export interface DispatchLeadResult {
  success: boolean;
  providerContactId?: string;
  error?: string;
}

export class EmailGatewayService {
  /**
   * Tests connection to an email provider with raw API key.
   */
  static async testConnection(
    providerKey: EmailProviderKey,
    apiKey: string,
    apiEndpoint?: string | null
  ): Promise<{ success: boolean; latencyMs?: number; error?: string }> {
    try {
      const adapter = getEmailProviderAdapter(providerKey);
      return await adapter.testConnection({ apiKey, apiEndpoint });
    } catch (err: any) {
      return { success: false, error: err.message || 'Connection test failed' };
    }
  }

  /**
   * Fetches remote audience lists/tags from the provider using raw or decrypted key.
   */
  static async fetchAudiences(
    providerKey: EmailProviderKey,
    apiKeyOrEncrypted: string,
    apiEndpoint?: string | null,
    isEncrypted = false
  ): Promise<EmailRemoteList[]> {
    try {
      const adapter = getEmailProviderAdapter(providerKey);
      const apiKey = isEncrypted ? decryptApiKey(apiKeyOrEncrypted) : apiKeyOrEncrypted;
      return await adapter.getAudiences({ apiKey, apiEndpoint });
    } catch {
      return [];
    }
  }

  /**
   * Dispatches a lead directly to the provider.
   */
  static async dispatchLead(options: DispatchLeadOptions): Promise<DispatchLeadResult> {
    try {
      const adapter = getEmailProviderAdapter(options.providerKey);
      const apiKey = decryptApiKey(options.encryptedApiKey);
      return await adapter.upsertSubscriber(
        { apiKey, apiEndpoint: options.apiEndpoint },
        options.listId,
        options.payload,
        options.tagId
      );
    } catch (err: any) {
      return {
        success: false,
        error: err.message || `Failed to dispatch lead to ${options.providerKey}`,
      };
    }
  }
}
