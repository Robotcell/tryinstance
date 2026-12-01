import {
  EmailProviderKey,
  EmailRemoteList,
  EmailSubscriberPayload,
} from '@instance/types';
import { AdapterCredentials, IEmailProviderAdapter } from './base.adapter';

export class FlodeskAdapter implements IEmailProviderAdapter {
  readonly providerKey: EmailProviderKey = 'flodesk';
  private readonly baseUrl = 'https://api.flodesk.com/v1';

  private getHeaders(apiKey: string) {
    const token = Buffer.from(`${apiKey}:`).toString('base64');
    return {
      Authorization: `Basic ${token}`,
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
      const res = await fetch(`${this.baseUrl}/segments`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      const latencyMs = Date.now() - startTime;
      if (!res.ok) {
        const errorText = await res.text();
        return {
          success: false,
          latencyMs,
          error: `Flodesk API error (${res.status}): ${errorText}`,
        };
      }

      return { success: true, latencyMs };
    } catch (err: any) {
      return {
        success: false,
        latencyMs: Date.now() - startTime,
        error: err.message || 'Network error connecting to Flodesk',
      };
    }
  }

  async getAudiences(credentials: AdapterCredentials): Promise<EmailRemoteList[]> {
    try {
      const res = await fetch(`${this.baseUrl}/segments`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      if (!res.ok) return [];
      const json = await res.json();
      const segments = Array.isArray(json) ? json : json?.data || [];

      return segments.map((s: any) => ({
        id: s.id,
        name: s.name || s.id,
        type: 'segment',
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
      const res = await fetch(`${this.baseUrl}/subscribers`, {
        method: 'POST',
        headers: this.getHeaders(credentials.apiKey),
        body: JSON.stringify({
          email: payload.email,
          first_name: payload.firstName || undefined,
          last_name: payload.lastName || undefined,
          segment_ids: listId ? [listId] : [],
          custom_fields: {
            instagram: payload.username ? `@${payload.username}` : undefined,
            phone: payload.phone || undefined,
            ...(payload.customFields || {}),
          },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return { success: false, error: `Flodesk API error (${res.status}): ${errText}` };
      }

      const json = await res.json();
      return {
        success: true,
        providerContactId: json.id,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Error pushing contact to Flodesk',
      };
    }
  }
}
