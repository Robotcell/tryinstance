import { EmailProviderKey } from '@instance/types';

export interface EmailProviderMeta {
  key: EmailProviderKey;
  name: string;
  tagline: string;
  category: 'ecommerce' | 'creator' | 'smb' | 'aesthetic' | 'b2b';
  authFields: {
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    requiresEndpoint?: boolean;
    endpointLabel?: string;
    endpointPlaceholder?: string;
  };
  docUrl: string;
  supportedEntities: ('lists' | 'tags' | 'segments')[];
}

export const EMAIL_PROVIDER_CATALOGS: Record<string, EmailProviderMeta> = {
  klaviyo: {
    key: 'klaviyo',
    name: 'Klaviyo',
    tagline: 'Leading email & SMS marketing for e-commerce and Shopify',
    category: 'ecommerce',
    authFields: {
      apiKeyLabel: 'Private API Key',
      apiKeyPlaceholder: 'pk_...',
    },
    docUrl: 'https://developers.klaviyo.com/en/docs/retrieve_api_credentials',
    supportedEntities: ['lists'],
  },
  mailchimp: {
    key: 'mailchimp',
    name: 'Mailchimp',
    tagline: 'Trusted email marketing and automations for SMBs and agencies',
    category: 'smb',
    authFields: {
      apiKeyLabel: 'API Key (with Data Center)',
      apiKeyPlaceholder: 'e.g. 7a8b...-us20',
      requiresEndpoint: false,
    },
    docUrl: 'https://mailchimp.com/help/about-api-keys/',
    supportedEntities: ['lists'],
  },
  kit: {
    key: 'kit',
    name: 'Kit (ConvertKit)',
    tagline: 'Tag-based email marketing and creator network for creators',
    category: 'creator',
    authFields: {
      apiKeyLabel: 'API Secret',
      apiKeyPlaceholder: 'kit_sec_... or api_secret',
    },
    docUrl: 'https://help.kit.com/en/articles/2502485-how-to-find-your-api-secret-in-kit',
    supportedEntities: ['tags'],
  },
  flodesk: {
    key: 'flodesk',
    name: 'Flodesk',
    tagline: 'High-design, aesthetic emails with unlimited subscriber pricing',
    category: 'aesthetic',
    authFields: {
      apiKeyLabel: 'API Key',
      apiKeyPlaceholder: 'flo_live_...',
    },
    docUrl: 'https://flodesk.com/api',
    supportedEntities: ['segments'],
  },
  activecampaign: {
    key: 'activecampaign',
    name: 'ActiveCampaign',
    tagline: 'Advanced automation, lead scoring, and CRM pipelines for B2B',
    category: 'b2b',
    authFields: {
      apiKeyLabel: 'API Key',
      apiKeyPlaceholder: 'ac_api_...',
      requiresEndpoint: true,
      endpointLabel: 'API URL',
      endpointPlaceholder: 'https://youraccount.api-us1.com',
    },
    docUrl: 'https://help.activecampaign.com/hc/en-us/articles/207317590-Getting-started-with-the-API',
    supportedEntities: ['lists', 'tags'],
  },
};

export function getEmailProviderCatalog(key: EmailProviderKey): EmailProviderMeta | undefined {
  return EMAIL_PROVIDER_CATALOGS[key];
}
