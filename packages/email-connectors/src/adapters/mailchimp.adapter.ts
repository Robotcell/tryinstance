import * as crypto from 'crypto';
import {
  EmailProviderKey,
  EmailRemoteList,
  EmailSubscriberPayload,
} from '@instance/types';
import { AdapterCredentials, IEmailProviderAdapter } from './base.adapter';

export class MailchimpAdapter implements IEmailProviderAdapter {
  readonly providerKey: EmailProviderKey = 'mailchimp';

  private extractDatacenter(apiKey: string): string {
    const parts = apiKey.split('-');
    if (parts.length > 1 && parts[1]) {
      return parts[1].trim();
    }
    return 'us1';
  }

  private getBaseUrl(apiKey: string): string {
    const dc = this.extractDatacenter(apiKey);
    return `https://${dc}.api.mailchimp.com/3.0`;
  }

  private getAuthHeader(apiKey: string) {
    const token = Buffer.from(`anystring:${apiKey}`).toString('base64');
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
      const url = `${this.getBaseUrl(credentials.apiKey)}/ping`;
      const res = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeader(credentials.apiKey),
      });

      const latencyMs = Date.now() - startTime;
      if (!res.ok) {
        const errorText = await res.text();
        return {
          success: false,
          latencyMs,
          error: `Mailchimp error (${res.status}): ${errorText}`,
        };
      }

      return { success: true, latencyMs };
    } catch (err: any) {
      return {
        success: false,
        latencyMs: Date.now() - startTime,
        error: err.message || 'Network error connecting to Mailchimp',
      };
    }
  }

  async getAudiences(credentials: AdapterCredentials): Promise<EmailRemoteList[]> {
    try {
      const url = `${this.getBaseUrl(credentials.apiKey)}/lists?count=100`;
      const res = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeader(credentials.apiKey),
      });

      if (!res.ok) return [];
      const json = await res.json();
      const lists = json?.lists || [];

      return lists.map((l: any) => ({
        id: l.id,
        name: l.name || l.id,
        type: 'list',
        memberCount: l.stats?.member_count,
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
      const subscriberHash = crypto
        .createHash('md5')
        .update(payload.email.toLowerCase().trim())
        .digest('hex');

      const url = `${this.getBaseUrl(credentials.apiKey)}/lists/${listId}/members/${subscriberHash}`;
      const res = await fetch(url, {
        method: 'PUT',
        headers: this.getAuthHeader(credentials.apiKey),
        body: JSON.stringify({
          email_address: payload.email,
          status_if_new: 'subscribed',
          status: 'subscribed',
          merge_fields: {
            FNAME: payload.firstName || '',
            LNAME: payload.lastName || '',
            PHONE: payload.phone || '',
            ...(payload.username ? { INSTAGRAM: `@${payload.username}` } : {}),
          },
          tags: payload.tags || ['instagram_lead'],
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return { success: false, error: `Mailchimp API error (${res.status}): ${errText}` };
      }

      const json = await res.json();
      return {
        success: true,
        providerContactId: json.id || subscriberHash,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Error pushing contact to Mailchimp',
      };
    }
  }
}
