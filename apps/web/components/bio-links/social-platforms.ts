export interface SocialPlatformInfo {
  key: string;
  name: string;
  placeholder: string;
  prefix?: string;
  formatUrl: (val: string) => string;
}

export const SOCIAL_PLATFORMS: Record<string, SocialPlatformInfo> = {
  instagram: {
    key: 'instagram',
    name: 'Instagram',
    placeholder: 'username',
    prefix: '@',
    formatUrl: (val) => {
      const clean = val.replace(/^@/, '').trim();
      return clean.startsWith('http') ? clean : `https://instagram.com/${clean}`;
    },
  },
  whatsapp: {
    key: 'whatsapp',
    name: 'WhatsApp',
    placeholder: '+1 555 123 4567',
    formatUrl: (val) => {
      const digits = val.replace(/[^\d+]/g, '');
      const clean = digits.startsWith('+') ? digits.slice(1) : digits;
      return `https://wa.me/${clean}`;
    },
  },
  tiktok: {
    key: 'tiktok',
    name: 'TikTok',
    placeholder: 'username',
    prefix: '@',
    formatUrl: (val) => {
      const clean = val.replace(/^@/, '').trim();
      return clean.startsWith('http') ? clean : `https://tiktok.com/@${clean}`;
    },
  },
  youtube: {
    key: 'youtube',
    name: 'YouTube',
    placeholder: '@channel or URL',
    formatUrl: (val) => {
      const trimmed = val.trim();
      return trimmed.startsWith('http') ? trimmed : `https://youtube.com/${trimmed.startsWith('@') ? trimmed : '@' + trimmed}`;
    },
  },
  twitter: {
    key: 'twitter',
    name: 'X (Twitter)',
    placeholder: 'username',
    prefix: '@',
    formatUrl: (val) => {
      const clean = val.replace(/^@/, '').trim();
      return clean.startsWith('http') ? clean : `https://x.com/${clean}`;
    },
  },
  facebook: {
    key: 'facebook',
    name: 'Facebook',
    placeholder: 'username or profile URL',
    formatUrl: (val) => {
      const trimmed = val.trim();
      return trimmed.startsWith('http') ? trimmed : `https://facebook.com/${trimmed}`;
    },
  },
  linkedin: {
    key: 'linkedin',
    name: 'LinkedIn',
    placeholder: 'profile URL or username',
    formatUrl: (val) => {
      const trimmed = val.trim();
      return trimmed.startsWith('http') ? trimmed : `https://linkedin.com/in/${trimmed}`;
    },
  },
  discord: {
    key: 'discord',
    name: 'Discord',
    placeholder: 'discord.gg/inviteCode',
    formatUrl: (val) => {
      const trimmed = val.trim();
      return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    },
  },
  telegram: {
    key: 'telegram',
    name: 'Telegram',
    placeholder: 'username or t.me/...',
    formatUrl: (val) => {
      const clean = val.replace(/^@/, '').trim();
      return clean.startsWith('http') ? clean : `https://t.me/${clean}`;
    },
  },
  email: {
    key: 'email',
    name: 'Email',
    placeholder: 'contact@brand.com',
    formatUrl: (val) => (val.startsWith('mailto:') ? val : `mailto:${val.trim()}`),
  },
  phone: {
    key: 'phone',
    name: 'Phone',
    placeholder: '+1 555 123 4567',
    formatUrl: (val) => (val.startsWith('tel:') ? val : `tel:${val.trim()}`),
  },
};
