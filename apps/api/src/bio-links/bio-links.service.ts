import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  Optional,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateBioSettingsDto } from './dto/update-bio-settings.dto';
import { SocialButtonInputDto } from './dto/upsert-social-buttons.dto';
import { BioLinkInputDto } from './dto/upsert-bio-links.dto';
import { TrackBioEventDto } from './dto/track-event.dto';
import { CaptureBioLeadDto } from './dto/capture-bio-lead.dto';
import { BioProductInputDto } from './dto/upsert-bio-products.dto';
import { UpsertBioFaqsDto } from './dto/upsert-bio-faqs.dto';

export const RESERVED_SLUGS = new Set([
  'api',
  'auth',
  'login',
  'signup',
  'logout',
  'dashboard',
  'invite',
  'setup',
  'settings',
  'l',
  'admin',
  'terms',
  'privacy',
  'pricing',
  'features',
  'about',
  'contact',
  'help',
  'support',
  'faq',
  'faqs',
  'status',
  'blog',
  'docs',
  'sitemap',
  'robots',
  'favicon',
  'public',
  'assets',
  'health',
  'metrics',
  'linktree',
  '_next',
  'undefined',
  'null',
]);

export function isReservedSlug(slug: string): boolean {
  if (!slug) return false;
  return RESERVED_SLUGS.has(slug.toLowerCase().trim());
}

export function sanitizeSlug(slug: string): string {
  return slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 48);
}

import { EmailConnectorsService } from '../email-connectors/email-connectors.service';
import { WebhooksService } from '../webhooks/webhooks.service';

@Injectable()
export class BioLinksService {
  private readonly logger = new Logger(BioLinksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailConnectorsService: EmailConnectorsService,
    @Optional() private readonly webhooksService?: WebhooksService,
  ) { }

  async getCompanyForUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        company: true,
        ownedCompanies: { take: 1 },
      },
    });

    const company = user?.company || user?.ownedCompanies?.[0];
    if (!company) {
      throw new NotFoundException('Company workspace not found for user');
    }
    return company;
  }

  async getOrCreateBioPage(userId: string) {
    const company = await this.getCompanyForUser(userId);

    let bioPage = await this.prisma.bioPage.findUnique({
      where: { companyId: company.id },
      include: {
        socialButtons: { orderBy: { order: 'asc' } },
        links: { orderBy: { order: 'asc' } },
        products: { orderBy: { order: 'asc' } },
        faqs: { orderBy: { order: 'asc' } },
      },
    });

    if (!bioPage) {
      let candidateSlug = sanitizeSlug(
        company.instagramHandle || company.companyId || company.name || 'brand',
      );
      if (!candidateSlug || candidateSlug.length < 2 || isReservedSlug(candidateSlug)) {
        candidateSlug = `page-${company.id.slice(-6)}`;
      }

      // Ensure uniqueness
      const existing = await this.prisma.bioPage.findUnique({
        where: { slug: candidateSlug },
      });
      if (existing || isReservedSlug(candidateSlug)) {
        candidateSlug = `${candidateSlug}-${Math.random().toString(36).substring(2, 6)}`;
      }

      bioPage = await this.prisma.bioPage.create({
        data: {
          companyId: company.id,
          slug: candidateSlug,
          displayName: company.name || 'My Brand',
          bio: company.companyDescription || 'Welcome to our official links.',
          avatarUrl: company.companyImage || null,
          coverType: 'mesh',
          coverColor: '#2f5c50',
          themePreset: 'instance-mesh',
          isPublished: true,
        },
        include: {
          socialButtons: { orderBy: { order: 'asc' } },
          links: { orderBy: { order: 'asc' } },
          products: { orderBy: { order: 'asc' } },
          faqs: { orderBy: { order: 'asc' } },
        },
      });
    }

    return bioPage;
  }

  async updateSettings(userId: string, dto: UpdateBioSettingsDto) {
    const company = await this.getCompanyForUser(userId);
    const bioPage = await this.getOrCreateBioPage(userId);

    const dataToUpdate: any = {};

    if (dto.slug !== undefined) {
      const cleanSlug = sanitizeSlug(dto.slug);
      if (!cleanSlug || cleanSlug.length < 2) {
        throw new BadRequestException('Handle must be at least 2 alphanumeric characters');
      }

      if (isReservedSlug(cleanSlug)) {
        throw new BadRequestException('This username / slug is reserved by the system');
      }

      if (cleanSlug !== bioPage.slug) {
        const conflict = await this.prisma.bioPage.findUnique({
          where: { slug: cleanSlug },
        });
        if (conflict && conflict.id !== bioPage.id) {
          throw new BadRequestException('This username / slug is already reserved');
        }
        dataToUpdate.slug = cleanSlug;
      }
    }

    if (dto.displayName !== undefined) dataToUpdate.displayName = dto.displayName;
    if (dto.location !== undefined) dataToUpdate.location = dto.location;
    if (dto.bio !== undefined) dataToUpdate.bio = dto.bio;
    if (dto.avatarUrl !== undefined) dataToUpdate.avatarUrl = dto.avatarUrl;
    if (dto.coverType !== undefined) dataToUpdate.coverType = dto.coverType;
    if (dto.coverColor !== undefined) dataToUpdate.coverColor = dto.coverColor;
    if (dto.coverImage !== undefined) dataToUpdate.coverImage = dto.coverImage;
    if (dto.themePreset !== undefined) dataToUpdate.themePreset = dto.themePreset;
    if (dto.themeConfig !== undefined) dataToUpdate.themeConfig = dto.themeConfig;
    if (dto.leadCaptureConfig !== undefined) dataToUpdate.leadCaptureConfig = dto.leadCaptureConfig;
    if (dto.contactCardConfig !== undefined) dataToUpdate.contactCardConfig = dto.contactCardConfig;
    if (dto.sectionOrder !== undefined) dataToUpdate.sectionOrder = dto.sectionOrder;
    if (dto.pixelConfig !== undefined) {
      if (dto.pixelConfig && typeof dto.pixelConfig === 'object') {
        const sanitizeId = (id: unknown) => {
          if (typeof id !== 'string') return '';
          const trimmed = id.trim();
          return /^[a-zA-Z0-9_-]+$/.test(trimmed) ? trimmed : '';
        };
        dataToUpdate.pixelConfig = {
          ...dto.pixelConfig,
          metaPixelId: sanitizeId(dto.pixelConfig.metaPixelId),
          metaAccessToken: typeof dto.pixelConfig.metaAccessToken === 'string' ? dto.pixelConfig.metaAccessToken.trim() : undefined,
          enableCapi: dto.pixelConfig.enableCapi !== false,
          tiktokPixelId: sanitizeId(dto.pixelConfig.tiktokPixelId),
          googleAnalyticsId: sanitizeId(dto.pixelConfig.googleAnalyticsId),
        };
      } else {
        dataToUpdate.pixelConfig = dto.pixelConfig;
      }
    }
    if (dto.mediaConfig !== undefined) dataToUpdate.mediaConfig = dto.mediaConfig;
    if (dto.categoryTabs !== undefined) dataToUpdate.categoryTabs = dto.categoryTabs;
    if (dto.isPublished !== undefined) dataToUpdate.isPublished = dto.isPublished;
    if (dto.seoTitle !== undefined) dataToUpdate.seoTitle = dto.seoTitle;
    if (dto.seoDescription !== undefined) dataToUpdate.seoDescription = dto.seoDescription;
    if (dto.faqTitle !== undefined) dataToUpdate.faqTitle = dto.faqTitle;
    if (dto.faqSubtitle !== undefined) dataToUpdate.faqSubtitle = dto.faqSubtitle;

    return this.prisma.bioPage.update({
      where: { id: bioPage.id },
      data: dataToUpdate,
      include: {
        socialButtons: { orderBy: { order: 'asc' } },
        links: { orderBy: { order: 'asc' } },
        products: { orderBy: { order: 'asc' } },
        faqs: { orderBy: { order: 'asc' } },
      },
    });
  }

  async checkSlugAvailability(userId: string, rawSlug: string) {
    const cleanSlug = sanitizeSlug(rawSlug || '');
    if (!cleanSlug || cleanSlug.length < 2) {
      return { available: false, reason: 'invalid', cleanSlug };
    }

    if (isReservedSlug(cleanSlug)) {
      return { available: false, reason: 'reserved', cleanSlug };
    }

    const bioPage = await this.getOrCreateBioPage(userId);
    if (cleanSlug === bioPage.slug) {
      return { available: true, cleanSlug };
    }

    const conflict = await this.prisma.bioPage.findUnique({
      where: { slug: cleanSlug },
      select: { id: true },
    });

    if (conflict && conflict.id !== bioPage.id) {
      return { available: false, reason: 'taken', cleanSlug };
    }

    return { available: true, cleanSlug };
  }

  async syncSocialButtons(userId: string, buttons: SocialButtonInputDto[]) {
    const bioPage = await this.getOrCreateBioPage(userId);

    // Atomically replace social buttons
    await this.prisma.$transaction(async (tx) => {
      await tx.bioSocialButton.deleteMany({
        where: { bioPageId: bioPage.id },
      });

      if (buttons && buttons.length > 0) {
        await tx.bioSocialButton.createMany({
          data: buttons.map((b, index) => ({
            bioPageId: bioPage.id,
            platform: b.platform,
            value: b.value,
            order: b.order !== undefined ? b.order : index,
            isActive: b.isActive !== undefined ? b.isActive : true,
          })),
        });
      }
    });

    return this.prisma.bioSocialButton.findMany({
      where: { bioPageId: bioPage.id },
      orderBy: { order: 'asc' },
    });
  }

  async syncLinks(userId: string, links: BioLinkInputDto[]) {
    const bioPage = await this.getOrCreateBioPage(userId);

    await this.prisma.$transaction(async (tx) => {
      const existingLinks = await tx.bioLink.findMany({
        where: { bioPageId: bioPage.id },
      });

      const incomingIds = links.filter((l) => l.id).map((l) => l.id as string);
      const toDelete = existingLinks.filter((l) => !incomingIds.includes(l.id));

      if (toDelete.length > 0) {
        await tx.bioLink.deleteMany({
          where: { id: { in: toDelete.map((l) => l.id) } },
        });
      }

      for (let i = 0; i < links.length; i++) {
        const link = links[i];
        const data = {
          title: link.title,
          subtitle: link.subtitle || null,
          url: link.url,
          iconUrl: link.iconUrl || null,
          iconName: link.iconName || null,
          badgeText: link.badgeText || null,
          linkType: link.linkType || 'standard',
          dmChannel: link.dmChannel || null,
          dmKeyword: link.dmKeyword || null,
          order: link.order !== undefined ? link.order : i,
          isActive: link.isActive !== undefined ? link.isActive : true,
          startDate: link.startDate ? new Date(link.startDate) : null,
          endDate: link.endDate ? new Date(link.endDate) : null,
          showCountdown: link.showCountdown ?? false,
          expirationAction: link.expirationAction || 'hide',
          redirectUrl: link.redirectUrl || null,
          isGated: link.isGated ?? false,
          gateType: link.gateType || 'passcode',
          passcode: link.passcode || null,
          gateHint: link.gateHint || null,
          category: link.category || null,
        };

        if (link.id && existingLinks.some((el) => el.id === link.id)) {
          await tx.bioLink.update({
            where: { id: link.id },
            data,
          });
        } else {
          await tx.bioLink.create({
            data: {
              ...data,
              bioPageId: bioPage.id,
            },
          });
        }
      }
    });

    return this.prisma.bioLink.findMany({
      where: { bioPageId: bioPage.id },
      orderBy: { order: 'asc' },
    });
  }

  async syncProducts(userId: string, products: BioProductInputDto[]) {
    const bioPage = await this.getOrCreateBioPage(userId);

    await this.prisma.$transaction(async (tx) => {
      const existingProducts = await tx.bioProduct.findMany({
        where: { bioPageId: bioPage.id },
      });

      const incomingIds = products.filter((p) => p.id).map((p) => p.id as string);
      const toDelete = existingProducts.filter((p) => !incomingIds.includes(p.id));

      if (toDelete.length > 0) {
        await tx.bioProduct.deleteMany({
          where: { id: { in: toDelete.map((p) => p.id) } },
        });
      }

      for (let i = 0; i < products.length; i++) {
        const prod = products[i];
        const data = {
          title: prod.title,
          description: prod.description || null,
          imageUrl: prod.imageUrl || null,
          price: prod.price || null,
          originalPrice: prod.originalPrice || null,
          buttonText: prod.buttonText || 'Buy Now',
          url: prod.url,
          badge: prod.badge || null,
          order: prod.order !== undefined ? prod.order : i,
          isActive: prod.isActive !== undefined ? prod.isActive : true,
          startDate: prod.startDate ? new Date(prod.startDate) : null,
          endDate: prod.endDate ? new Date(prod.endDate) : null,
          showCountdown: prod.showCountdown ?? false,
          expirationAction: prod.expirationAction || 'hide',
          redirectUrl: prod.redirectUrl || null,
          category: prod.category || null,
        };

        if (prod.id && existingProducts.some((ep) => ep.id === prod.id)) {
          await tx.bioProduct.update({
            where: { id: prod.id },
            data,
          });
        } else {
          await tx.bioProduct.create({
            data: {
              ...data,
              bioPageId: bioPage.id,
            },
          });
        }
      }
    });

    return this.prisma.bioProduct.findMany({
      where: { bioPageId: bioPage.id },
      orderBy: { order: 'asc' },
    });
  }

  async syncFaqs(userId: string, dto: UpsertBioFaqsDto) {
    const bioPage = await this.getOrCreateBioPage(userId);

    if (dto.title !== undefined || dto.subtitle !== undefined) {
      await this.prisma.bioPage.update({
        where: { id: bioPage.id },
        data: {
          ...(dto.title !== undefined ? { faqTitle: dto.title } : {}),
          ...(dto.subtitle !== undefined ? { faqSubtitle: dto.subtitle } : {}),
        },
      });
    }

    const faqs = dto.faqs || [];

    await this.prisma.$transaction(async (tx) => {
      const existingFaqs = await tx.bioFaq.findMany({
        where: { bioPageId: bioPage.id },
      });

      const incomingIds = faqs.filter((f) => f.id).map((f) => f.id as string);
      const toDelete = existingFaqs.filter((f) => !incomingIds.includes(f.id));

      if (toDelete.length > 0) {
        await tx.bioFaq.deleteMany({
          where: { id: { in: toDelete.map((f) => f.id) } },
        });
      }

      for (let i = 0; i < faqs.length; i++) {
        const item = faqs[i];
        const data = {
          question: item.question,
          answer: item.answer,
          order: item.order !== undefined ? item.order : i,
          isActive: item.isActive !== undefined ? item.isActive : true,
        };

        if (item.id && existingFaqs.some((ef) => ef.id === item.id)) {
          await tx.bioFaq.update({
            where: { id: item.id },
            data,
          });
        } else {
          await tx.bioFaq.create({
            data: {
              ...data,
              bioPageId: bioPage.id,
            },
          });
        }
      }
    });

    return this.prisma.bioFaq.findMany({
      where: { bioPageId: bioPage.id },
      orderBy: { order: 'asc' },
    });
  }

  async getPublicBioPage(slug: string) {
    const cleanSlug = sanitizeSlug(slug);
    const bioPage = await this.prisma.bioPage.findUnique({
      where: { slug: cleanSlug },
      include: {
        socialButtons: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
        links: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
        products: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
        faqs: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!bioPage || !bioPage.isPublished) {
      return null;
    }

    return bioPage;
  }

  async trackEvent(dto: TrackBioEventDto) {
    const cleanSlug = sanitizeSlug(dto.slug);
    const bioPage = await this.prisma.bioPage.findUnique({
      where: { slug: cleanSlug },
    });

    if (!bioPage) return { ok: false };

    // Clean device type
    let deviceCategory = dto.deviceType || 'mobile';
    if (dto.deviceType?.toLowerCase().includes('instagram') || dto.referrer?.toLowerCase().includes('instagram')) {
      deviceCategory = 'Instagram Browser';
    }

    // Clean referrer
    let cleanReferrer = 'Direct';
    if (dto.referrer) {
      const refLower = dto.referrer.toLowerCase();
      if (refLower.includes('instagram') || refLower.includes('ig')) cleanReferrer = 'Instagram';
      else if (refLower.includes('tiktok')) cleanReferrer = 'TikTok';
      else if (refLower.includes('google') || refLower.includes('bing')) cleanReferrer = 'Search (Google)';
      else if (refLower.includes('facebook') || refLower.includes('fb')) cleanReferrer = 'Facebook';
      else if (refLower.includes('youtube')) cleanReferrer = 'YouTube';
      else if (refLower.includes('t.co') || refLower.includes('twitter') || refLower.includes('x.com')) cleanReferrer = 'X (Twitter)';
      else if (refLower.startsWith('http')) cleanReferrer = 'External Web';
    }

    // Create event log
    await this.prisma.bioAnalyticsEvent.create({
      data: {
        bioPageId: bioPage.id,
        bioLinkId: dto.linkId || null,
        platform: dto.platform || null,
        type: dto.type,
        targetUrl: dto.targetUrl || null,
        referrer: cleanReferrer,
        deviceType: deviceCategory,
      },
    });

    // If it's a click, increment denormalized counters
    if (dto.type === 'click') {
      if (dto.linkId) {
        await this.prisma.bioLink.updateMany({
          where: { id: dto.linkId, bioPageId: bioPage.id },
          data: { clicksCount: { increment: 1 } },
        });
      }
      if (dto.platform) {
        await this.prisma.bioSocialButton.updateMany({
          where: { platform: dto.platform, bioPageId: bioPage.id },
          data: { clicksCount: { increment: 1 } },
        });
      }
    }

    // Dispatch Server-Side Meta CAPI event if enabled
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://tryinstance.vercel.app').replace(/\/+$/, '');
    const pixelConfig = bioPage.pixelConfig as any;
    if (pixelConfig?.metaPixelId && pixelConfig.enableCapi !== false) {
      if (dto.type === 'view' && pixelConfig.trackPageView !== false) {
        this.dispatchMetaCapiEvent({
          pixelId: pixelConfig.metaPixelId,
          accessToken: pixelConfig.metaAccessToken,
          eventName: 'PageView',
          sourceUrl: `${appUrl}/l/${cleanSlug}`,
          userData: {
            userAgent: deviceCategory,
          },
        });
      } else if ((dto.type === 'click' || dto.type === 'product_click') && pixelConfig.trackCheckout !== false) {
        this.dispatchMetaCapiEvent({
          pixelId: pixelConfig.metaPixelId,
          accessToken: pixelConfig.metaAccessToken,
          eventName: 'InitiateCheckout',
          sourceUrl: dto.targetUrl || `${appUrl}/l/${cleanSlug}`,
          userData: {
            userAgent: deviceCategory,
          },
          customData: {
            linkId: dto.linkId,
            platform: dto.platform,
          },
        });
      }
    }

    return { ok: true };
  }

  async captureLead(dto: CaptureBioLeadDto) {
    const cleanSlug = sanitizeSlug(dto.slug);
    const bioPage = await this.prisma.bioPage.findUnique({
      where: { slug: cleanSlug },
    });

    if (!bioPage) {
      throw new NotFoundException(`Bio page not found for handle: ${cleanSlug}`);
    }

    const lead = await this.prisma.bioLead.create({
      data: {
        bioPageId: bioPage.id,
        name: dto.name || null,
        email: dto.email || null,
        phone: dto.phone || null,
        tag: dto.tag || 'bio-link-lead',
      },
    });

    // Fire conversion event for bio link metrics
    await this.prisma.bioAnalyticsEvent.create({
      data: {
        bioPageId: bioPage.id,
        type: 'lead_captured',
        platform: 'lead_form',
      },
    });

    // Dispatch Server-Side Meta CAPI Lead event if configured
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://tryinstance.vercel.app').replace(/\/+$/, '');
    const pixelConfig = bioPage.pixelConfig as any;
    if (pixelConfig?.metaPixelId && pixelConfig.enableCapi !== false && pixelConfig.trackLead !== false) {
      this.dispatchMetaCapiEvent({
        pixelId: pixelConfig.metaPixelId,
        accessToken: pixelConfig.metaAccessToken,
        eventName: 'Lead',
        sourceUrl: `${appUrl}/l/${cleanSlug}`,
        userData: {
          email: dto.email || undefined,
          phone: dto.phone || undefined,
        },
        customData: {
          tag: dto.tag || 'bio-link-lead',
        },
      });
    }

    // Dual-write to connected email provider and internal audience list
    const leadConfig = (bioPage.leadCaptureConfig as any) || {};
    if (dto.email && this.emailConnectorsService) {
      this.emailConnectorsService
        .dispatchDualWrite({
          companyId: bioPage.companyId,
          email: dto.email,
          phone: dto.phone || null,
          targetAudienceListId: leadConfig.targetAudienceListId || null,
          emailConnectorId: leadConfig.emailConnectorId || null,
          targetProviderListId: leadConfig.targetProviderListId || null,
          source: 'bio_page',
          bioLeadId: lead.id,
        })
        .catch((err: any) => {
          this.logger.warn(`Failed dual-write for bio lead: ${err.message}`);
        });
    }

    if (this.webhooksService) {
      this.webhooksService.dispatch(bioPage.companyId, 'bio_link.lead_captured', {
        leadId: lead.id,
        bioPageId: bioPage.id,
        slug: cleanSlug,
        email: dto.email || null,
        phone: dto.phone || null,
        tag: dto.tag || 'bio-link-lead',
      });
      if (dto.email || dto.phone) {
        this.webhooksService.dispatch(bioPage.companyId, 'contact.info_captured', {
          source: 'bio_page',
          bioLeadId: lead.id,
          slug: cleanSlug,
          email: dto.email || null,
          phone: dto.phone || null,
        });
      }
    }

    return { success: true, leadId: lead.id };
  }

  private async dispatchMetaCapiEvent(params: {
    pixelId: string;
    accessToken?: string;
    eventName: string;
    sourceUrl?: string;
    userData?: {
      email?: string;
      phone?: string;
      userAgent?: string;
    };
    customData?: Record<string, any>;
  }) {
    if (!params.pixelId) return;
    const token =
      params.accessToken ||
      process.env.META_CAPI_TOKEN ||
      process.env.INSTAGRAM_ACCESS_TOKEN ||
      process.env.META_ACCESS_TOKEN;
    if (!token) return;

    try {
      const crypto = await import('crypto');
      const hashSha256 = (val?: string) => {
        if (!val) return undefined;
        return crypto.createHash('sha256').update(val.trim().toLowerCase()).digest('hex');
      };

      const payload = {
        data: [
          {
            event_name: params.eventName,
            event_time: Math.floor(Date.now() / 1000),
            event_source_url: params.sourceUrl,
            action_source: 'website',
            user_data: {
              em: params.userData?.email ? [hashSha256(params.userData.email)] : undefined,
              ph: params.userData?.phone ? [hashSha256(params.userData.phone.replace(/[^0-9]/g, ''))] : undefined,
              client_user_agent: params.userData?.userAgent || undefined,
            },
            custom_data: params.customData,
          },
        ],
      };

      fetch(`https://graph.facebook.com/v19.0/${params.pixelId}/events?access_token=${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => { });
    } catch {
      // Ignore background CAPI network error
    }
  }

  async getAnalytics(userId: string, timeRange = '30d') {
    const bioPage = await this.getOrCreateBioPage(userId);

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    let numDays = 30;

    switch (timeRange) {
      case 'today':
        startDate = todayStart;
        numDays = 1;
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        numDays = 7;
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        numDays = 90;
        break;
      case 'all':
        startDate = new Date(bioPage.createdAt);
        numDays = Math.max(1, Math.ceil((now.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)));
        break;
      case '30d':
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        numDays = 30;
        break;
    }

    const events = await this.prisma.bioAnalyticsEvent.findMany({
      where: {
        bioPageId: bioPage.id,
        createdAt: { gte: startDate },
      },
      orderBy: { createdAt: 'asc' },
    });

    let totalViews = 0;
    let todayViews = 0;
    let totalClicks = 0;
    let todayClicks = 0;
    let socialClicksTotal = 0;
    let linkClicksTotal = 0;

    const deviceCounts: Record<string, number> = {};
    const referrerCounts: Record<string, number> = {};
    const dailyMap: Record<string, { date: string; views: number; linkClicks: number; socialClicks: number; totalClicks: number }> = {};

    // Seed calendar days to guarantee continuous timeline with zero gaps
    for (let i = 0; i <= numDays; i++) {
      const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      if (d > now && timeRange !== 'today') continue;
      const key = d.toISOString().split('T')[0];
      dailyMap[key] = { date: key, views: 0, linkClicks: 0, socialClicks: 0, totalClicks: 0 };
    }

    for (const ev of events) {
      const dateKey = ev.createdAt.toISOString().split('T')[0];
      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = { date: dateKey, views: 0, linkClicks: 0, socialClicks: 0, totalClicks: 0 };
      }

      const isToday = ev.createdAt >= todayStart;

      if (ev.type === 'view') {
        totalViews++;
        if (isToday) todayViews++;
        dailyMap[dateKey].views++;
      } else if (ev.type === 'click') {
        totalClicks++;
        if (isToday) todayClicks++;
        dailyMap[dateKey].totalClicks++;

        if (ev.platform) {
          socialClicksTotal++;
          dailyMap[dateKey].socialClicks++;
        } else {
          linkClicksTotal++;
          dailyMap[dateKey].linkClicks++;
        }
      }

      // Aggregate devices and referrers
      const dev = ev.deviceType || 'Mobile';
      deviceCounts[dev] = (deviceCounts[dev] || 0) + 1;

      const ref = ev.referrer || 'Direct';
      referrerCounts[ref] = (referrerCounts[ref] || 0) + 1;
    }

    const timeSeries = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));
    const ctr = totalViews > 0 ? Number(((totalClicks / totalViews) * 100).toFixed(1)) : 0;

    // Per-link performance with both clicksToday and clicksTotal
    const links = await this.prisma.bioLink.findMany({
      where: { bioPageId: bioPage.id },
      orderBy: { clicksCount: 'desc' },
    });

    const linkStats = links.map((l) => {
      const todayCount = events.filter(
        (e) => e.type === 'click' && e.bioLinkId === l.id && e.createdAt >= todayStart,
      ).length;
      return {
        id: l.id,
        title: l.title,
        url: l.url,
        clicksToday: todayCount,
        clicksTotal: l.clicksCount,
        isActive: l.isActive,
      };
    });

    // Per-social-button performance
    const socialButtons = await this.prisma.bioSocialButton.findMany({
      where: { bioPageId: bioPage.id },
      orderBy: { clicksCount: 'desc' },
    });

    const socialStats = socialButtons.map((b) => {
      const todayCount = events.filter(
        (e) => e.type === 'click' && e.platform === b.platform && e.createdAt >= todayStart,
      ).length;
      return {
        id: b.id,
        platform: b.platform,
        value: b.value,
        clicksToday: todayCount,
        clicksTotal: b.clicksCount,
        isActive: b.isActive,
      };
    });

    // Format breakdown distributions
    const totalEventsCount = Math.max(1, events.length);
    const devices = Object.entries(deviceCounts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / totalEventsCount) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    const referrers = Object.entries(referrerCounts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / totalEventsCount) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalViews,
      todayViews,
      totalClicks,
      todayClicks,
      socialClicksTotal,
      linkClicksTotal,
      ctr,
      timeRange,
      timeSeries,
      links: linkStats,
      socialButtons: socialStats,
      devices,
      referrers,
    };
  }

  async getBioPageLeads(companyId: string, bioPageId: string) {
    return this.prisma.bioLead.findMany({
      where: {
        bioPageId,
        bioPage: { companyId },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
