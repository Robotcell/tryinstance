export interface SocialButtonData {
  id?: string;
  platform: string;
  value: string;
  order: number;
  isActive: boolean;
}

export interface LinkCardData {
  id?: string;
  title: string;
  subtitle?: string;
  url: string;
  iconUrl?: string;
  iconName?: string;
  badgeText?: string;
  linkType?: 'standard' | 'dm_trigger';
  dmChannel?: 'instagram' | 'whatsapp';
  dmKeyword?: string;
  order: number;
  isActive: boolean;
  clicksCount?: number;
  startDate?: string | null;
  endDate?: string | null;
  showCountdown?: boolean;
  expirationAction?: 'hide' | 'disabled' | 'redirect';
  redirectUrl?: string | null;
  isGated?: boolean;
  gateType?: 'passcode' | 'email';
  passcode?: string | null;
  gateHint?: string | null;
  category?: string | null;
}

export interface ThemeConfig {
  buttonRadius?: 'rounded-md' | 'rounded-2xl' | 'rounded-full';
  buttonStyle?: 'solid' | 'outline' | 'pop-3d' | 'glass';
  cardBlur?: boolean;
  customBg?: string;
  textColor?: string;
}

export interface LeadCaptureConfig {
  enabled: boolean;
  headline?: string;
  description?: string;
  showName?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  buttonText?: string;
  successMessage?: string;
  tag?: string;
  leadMagnetUrl?: string;
  leadMagnetButtonText?: string;
  targetAudienceListId?: string | null;
  emailConnectorId?: string | null;
  targetProviderListId?: string | null;
}

export interface ContactCardConfig {
  enabled: boolean;
  headline?: string;
  buttonText?: string;
  name?: string;
  title?: string;
  company?: string;
  phone?: string;
  email?: string;
  website?: string;
  note?: string;
}

export interface ProductCardData {
  id?: string;
  title: string;
  description?: string;
  imageUrl?: string;
  price?: string;
  originalPrice?: string;
  buttonText: string;
  url: string;
  badge?: string;
  order: number;
  isActive: boolean;
  clicksCount?: number;
  startDate?: string | null;
  endDate?: string | null;
  showCountdown?: boolean;
  expirationAction?: 'hide' | 'disabled' | 'redirect';
  redirectUrl?: string | null;
  category?: string | null;
}

export interface FaqItemData {
  id?: string;
  question: string;
  answer: string;
  order: number;
  isActive: boolean;
}

export interface PixelConfig {
  metaPixelId?: string;
  metaAccessToken?: string;
  enableCapi?: boolean;
  tiktokPixelId?: string;
  googleAnalyticsId?: string;
  trackPageView?: boolean;
  trackLead?: boolean;
  trackCheckout?: boolean;
}

export interface MediaEmbedItem {
  id: string;
  platform: 'youtube' | 'spotify' | 'instagram' | 'custom';
  url: string;
  title?: string;
  displayFormat: 'inline' | 'expandable';
  isActive: boolean;
}

export interface CategoryTabsConfig {
  enabled: boolean;
  tabs: string[];
}

export interface SectionOrderItem {
  id: string;
  name: string;
  enabled: boolean;
}

export const DEFAULT_SECTION_ORDER: SectionOrderItem[] = [
  { id: 'contact_card', name: 'Digital Contact Card (vCard)', enabled: true },
  { id: 'lead_capture', name: 'Lead Capture Form', enabled: true },
  { id: 'products', name: 'Products & Digital Offers', enabled: true },
  { id: 'links', name: 'Custom Links & DM Triggers', enabled: true },
  { id: 'media', name: 'Embedded Media Player', enabled: true },
  { id: 'faqs', name: 'FAQ Accordion', enabled: true },
];

export interface BioPageData {
  id: string;
  companyId: string;
  slug: string;
  displayName: string;
  location?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  coverType: 'mesh' | 'color' | 'image';
  coverColor?: string | null;
  coverImage?: string | null;
  themePreset: string;
  themeConfig?: ThemeConfig | null;
  leadCaptureConfig?: LeadCaptureConfig | null;
  contactCardConfig?: ContactCardConfig | null;
  sectionOrder?: SectionOrderItem[] | null;
  pixelConfig?: PixelConfig | null;
  mediaConfig?: MediaEmbedItem[] | null;
  categoryTabs?: CategoryTabsConfig | null;
  faqTitle?: string | null;
  faqSubtitle?: string | null;
  isPublished: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  socialButtons: SocialButtonData[];
  links: LinkCardData[];
  products?: ProductCardData[];
  faqs?: FaqItemData[];
}
