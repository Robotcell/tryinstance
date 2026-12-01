import {
  EmailProviderKey,
  EmailRemoteList,
  EmailSubscriberPayload,
} from '@instance/types';
import { AdapterCredentials, IEmailProviderAdapter } from './base.adapter';

export class ActiveCampaignAdapter implements IEmailProviderAdapter {
  readonly providerKey: EmailProviderKey = 'activecampaign';

  private normalizeBaseUrl(endpoint?: string | null): string {
    if (!endpoint) return 'https://youraccount.api-us1.com';
    return endpoint.trim().replace(/\/+$/, '');
  }

  private getHeaders(apiKey: string) {
    return {
      'Api-Token': apiKey,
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
      const baseUrl = this.normalizeBaseUrl(credentials.apiEndpoint);
      const res = await fetch(`${baseUrl}/api/3/lists?limit=1`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      const latencyMs = Date.now() - startTime;
      if (!res.ok) {
        const errorText = await res.text();
        return {
          success: false,
          latencyMs,
          error: `ActiveCampaign error (${res.status}): ${errorText}`,
        };
      }

      return { success: true, latencyMs };
    } catch (err: any) {
      return {
        success: false,
        latencyMs: Date.now() - startTime,
        error: err.message || 'Network error connecting to ActiveCampaign',
      };
    }
  }

  async getAudiences(credentials: AdapterCredentials): Promise<EmailRemoteList[]> {
    try {
      const baseUrl = this.normalizeBaseUrl(credentials.apiEndpoint);
      const res = await fetch(`${baseUrl}/api/3/lists?limit=100`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      if (!res.ok) return [];
      const json = await res.json();
      const lists = json?.lists || [];

      return lists.map((l: any) => ({
        id: String(l.id),
        name: l.name || String(l.id),
        type: 'list',
        memberCount: Number.isFinite(Number(l.stringid)) ? Number(l.stringid) : 0,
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
      const baseUrl = this.normalizeBaseUrl(credentials.apiEndpoint);

      // 1. Sync contact
      const contactRes = await fetch(`${baseUrl}/api/3/contact/sync`, {
        method: 'POST',
        headers: this.getHeaders(credentials.apiKey),
        body: JSON.stringify({
          contact: {
            email: payload.email,
            firstName: payload.firstName || undefined,
            lastName: payload.lastName || undefined,
            phone: payload.phone || undefined,
          },
        }),
      });

      if (!contactRes.ok) {
        const errText = await contactRes.text();
        return { success: false, error: `ActiveCampaign sync error (${contactRes.status}): ${errText}` };
      }

      const contactJson = await contactRes.json();
      const contactId = contactJson?.contact?.id;

      // 2. Add to list if listId specified
      if (listId && contactId) {
        const listRes = await fetch(`${baseUrl}/api/3/contactLists`, {
          method: 'POST',
          headers: this.getHeaders(credentials.apiKey),
          body: JSON.stringify({
            contactList: {
              list: listId,
              contact: contactId,
              status: 1, // 1 = Active / Subscribed
            },
          }),
        });
        if (!listRes.ok) {
          const errText = await listRes.text();
          return {
            success: false,
            providerContactId: String(contactId),
            error: `ActiveCampaign list subscription error (${listRes.status}): ${errText}`,
          };
        }
      }

      return {
        success: true,
        providerContactId: contactId ? String(contactId) : undefined,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Error pushing contact to ActiveCampaign',
      };
    }
  }
}
