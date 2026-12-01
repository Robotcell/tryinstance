import {
  EmailProviderKey,
  EmailRemoteList,
  EmailSubscriberPayload,
} from '@instance/types';
import { AdapterCredentials, IEmailProviderAdapter } from './base.adapter';

export class KitAdapter implements IEmailProviderAdapter {
  readonly providerKey: EmailProviderKey = 'kit';
  private readonly baseUrl = 'https://api.kit.com/v4';

  private getHeaders(apiKey: string) {
    return {
      'X-Kit-Api-Key': apiKey,
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  async testConnection(credentials: AdapterCredentials): Promise<{
    success: boolean;
    latencyMs?: number;
    error?: string;
  }> {
    const startTime = Date.now();
    try {
      const res = await fetch(`${this.baseUrl}/tags`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      const latencyMs = Date.now() - startTime;
      if (!res.ok) {
        const errorText = await res.text();
        return {
          success: false,
          latencyMs,
          error: `Kit API error (${res.status}): ${errorText}`,
        };
      }

      return { success: true, latencyMs };
    } catch (err: any) {
      return {
        success: false,
        latencyMs: Date.now() - startTime,
        error: err.message || 'Network error connecting to Kit',
      };
    }
  }

  async getAudiences(credentials: AdapterCredentials): Promise<EmailRemoteList[]> {
    return this.getTags(credentials);
  }

  async getTags(credentials: AdapterCredentials): Promise<EmailRemoteList[]> {
    try {
      const res = await fetch(`${this.baseUrl}/tags`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      if (!res.ok) return [];
      const json = await res.json();
      const tags = json?.tags || [];

      return tags.map((t: any) => ({
        id: String(t.id),
        name: t.name || String(t.id),
        type: 'tag',
      }));
    } catch {
      return [];
    }
  }

  async upsertSubscriber(
    credentials: AdapterCredentials,
    listId: string,
    payload: EmailSubscriberPayload
  ): Promise<{
    success: boolean;
    providerContactId?: string;
    error?: string;
  }> {
    try {
      // Kit allows adding subscriber to a tag directly: POST /v4/tags/{tag_id}/subscribers
      // Or general subscribers endpoint: POST /v4/subscribers
      const endpoint = listId
        ? `${this.baseUrl}/tags/${listId}/subscribers`
        : `${this.baseUrl}/subscribers`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: this.getHeaders(credentials.apiKey),
        body: JSON.stringify({
          email_address: payload.email,
          first_name: payload.firstName || payload.username || undefined,
          fields: {
            instagram_handle: payload.username ? `@${payload.username}` : undefined,
            phone_number: payload.phone || undefined,
            ...(payload.customFields || {}),
          },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return { success: false, error: `Kit API error (${res.status}): ${errText}` };
      }

      const json = await res.json();
      const subscriberId = json?.subscriber?.id || json?.id;

      return {
        success: true,
        providerContactId: subscriberId ? String(subscriberId) : undefined,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Error pushing contact to Kit',
      };
    }
  }
}
