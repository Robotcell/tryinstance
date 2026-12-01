import {
  EmailProviderKey,
  EmailRemoteList,
  EmailSubscriberPayload,
} from '@instance/types';
import { AdapterCredentials, IEmailProviderAdapter } from './base.adapter';

export class KlaviyoAdapter implements IEmailProviderAdapter {
  readonly providerKey: EmailProviderKey = 'klaviyo';
  private readonly baseUrl = 'https://a.klaviyo.com/api';
  private readonly revision = '2024-07-15';

  private getHeaders(apiKey: string) {
    return {
      Authorization: `Klaviyo-API-Key ${apiKey}`,
      revision: this.revision,
      accept: 'application/json',
      'content-type': 'application/json',
    };
  }

  async testConnection(credentials: AdapterCredentials): Promise<{
    success: boolean;
    latencyMs?: number;
    error?: string;
  }> {
    const startTime = Date.now();
    try {
      const res = await fetch(`${this.baseUrl}/lists/`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      const latencyMs = Date.now() - startTime;
      if (!res.ok) {
        const errorText = await res.text();
        return {
          success: false,
          latencyMs,
          error: `Klaviyo API error (${res.status}): ${errorText}`,
        };
      }

      return { success: true, latencyMs };
    } catch (err: any) {
      return {
        success: false,
        latencyMs: Date.now() - startTime,
        error: err.message || 'Network error connecting to Klaviyo',
      };
    }
  }

  async getAudiences(credentials: AdapterCredentials): Promise<EmailRemoteList[]> {
    try {
      const res = await fetch(`${this.baseUrl}/lists/`, {
        method: 'GET',
        headers: this.getHeaders(credentials.apiKey),
      });

      if (!res.ok) return [];
      const json = await res.json();
      const lists = json?.data || [];

      return lists.map((l: any) => ({
        id: l.id,
        name: l.attributes?.name || l.id,
        type: 'list',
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
      // 1. Create or update profile
      const profileRes = await fetch(`${this.baseUrl}/profile-import/`, {
        method: 'POST',
        headers: this.getHeaders(credentials.apiKey),
        body: JSON.stringify({
          data: {
            type: 'profile',
            attributes: {
              email: payload.email,
              phone_number: payload.phone || undefined,
              first_name: payload.firstName || undefined,
              last_name: payload.lastName || undefined,
              properties: {
                instagram_handle: payload.username ? `@${payload.username}` : undefined,
                lead_source: 'instagram_automation',
                ...(payload.customFields || {}),
              },
            },
          },
        }),
      });

      let profileId: string | undefined;
      if (profileRes.ok) {
        const profileJson = await profileRes.json();
        profileId = profileJson?.data?.id;
      }

      // 2. Add profile to list if listId is provided
      if (listId) {
        const subRes = await fetch(`${this.baseUrl}/lists/${listId}/relationships/profiles/`, {
          method: 'POST',
          headers: this.getHeaders(credentials.apiKey),
          body: JSON.stringify({
            data: [
              {
                type: 'profile',
                id: profileId,
                attributes: profileId ? undefined : { email: payload.email },
              },
            ],
          }),
        });

        if (!subRes.ok) {
          const errText = await subRes.text();
          return { success: false, error: `Failed to add to Klaviyo list: ${errText}` };
        }
      } else if (!profileRes.ok) {
        const errText = await profileRes.text();
        return { success: false, error: `Failed to create Klaviyo profile: ${errText}` };
      }

      return {
        success: true,
        providerContactId: profileId,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Error pushing contact to Klaviyo',
      };
    }
  }
}
