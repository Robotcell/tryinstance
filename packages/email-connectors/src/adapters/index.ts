import { EmailProviderKey } from '@instance/types';
import { IEmailProviderAdapter } from './base.adapter';
import { KlaviyoAdapter } from './klaviyo.adapter';
import { MailchimpAdapter } from './mailchimp.adapter';
import { KitAdapter } from './kit.adapter';
import { FlodeskAdapter } from './flodesk.adapter';
import { ActiveCampaignAdapter } from './activecampaign.adapter';

export * from './base.adapter';
export * from './klaviyo.adapter';
export * from './mailchimp.adapter';
export * from './kit.adapter';
export * from './flodesk.adapter';
export * from './activecampaign.adapter';

const adapters: Record<string, IEmailProviderAdapter> = {
  klaviyo: new KlaviyoAdapter(),
  mailchimp: new MailchimpAdapter(),
  kit: new KitAdapter(),
  flodesk: new FlodeskAdapter(),
  activecampaign: new ActiveCampaignAdapter(),
};

export function getEmailProviderAdapter(providerKey: EmailProviderKey): IEmailProviderAdapter {
  const adapter = adapters[providerKey];
  if (!adapter) {
    throw new Error(`Unsupported email provider: "${providerKey}". Supported: ${Object.keys(adapters).join(', ')}`);
  }
  return adapter;
}
