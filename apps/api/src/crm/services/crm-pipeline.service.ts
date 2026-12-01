import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CrmPipelineService {
  constructor(private readonly prisma: PrismaService) {}

  async updateLeadStatus(userCompanyId: string, profileId: string, status: string) {
    if (!userCompanyId) {
      throw new ForbiddenException('User has no company assigned');
    }

    const profile = await this.prisma.instagramUserProfile.findUnique({
      where: { id: profileId },
      include: { instagramAccount: true },
    });

    if (!profile || profile.instagramAccount?.companyId !== userCompanyId) {
      throw new NotFoundException('Lead profile not found');
    }

    const updated = await this.prisma.instagramUserProfile.update({
      where: { id: profileId },
      data: {
        status,
        updatedAt: new Date(),
      },
    });

    // Also sync with Conversation funnel stage if conversation exists
    await this.prisma.conversation.updateMany({
      where: {
        instagramAccountId: profile.instagramAccountId,
        participantId: profile.instagramUserId,
      },
      data: {
        currentFunnelStage: status,
        updatedAt: new Date(),
      },
    });

    return { success: true, lead: updated };
  }

  async updateLeadTags(userCompanyId: string, profileId: string, tags: string[]) {
    if (!userCompanyId) {
      throw new ForbiddenException('User has no company assigned');
    }

    const profile = await this.prisma.instagramUserProfile.findUnique({
      where: { id: profileId },
      include: { instagramAccount: true },
    });

    if (!profile || profile.instagramAccount?.companyId !== userCompanyId) {
      throw new NotFoundException('Lead profile not found');
    }

    const updated = await this.prisma.instagramUserProfile.update({
      where: { id: profileId },
      data: {
        tags,
        updatedAt: new Date(),
      },
    });

    return { success: true, tags: updated.tags };
  }

  async getPipelineConfig(userCompanyId: string) {
    if (!userCompanyId) {
      throw new ForbiddenException('User has no company assigned');
    }

    const company = await this.prisma.company.findUnique({
      where: { id: userCompanyId },
      select: {
        customStatuses: true,
        customTags: true,
        cannedShortcuts: true,
      },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const defaultStatuses = ['New', 'Engaged', 'Qualified'];
    const customStatuses =
      company.customStatuses !== null &&
        company.customStatuses !== undefined &&
        Array.isArray(company.customStatuses) &&
        (company.customStatuses as string[]).length > 0
        ? (company.customStatuses as string[])
        : defaultStatuses;

    const defaultTags = ['VIP', 'Hot Lead', 'High Budget', 'Warm'];
    const customTags =
      company.customTags !== null &&
        company.customTags !== undefined &&
        Array.isArray(company.customTags)
        ? (company.customTags as string[])
        : defaultTags;

    const defaultShortcuts = [
      { id: '1', shortcut: '/hello', title: 'Welcome Greeting', message: 'Hi there! Thanks for reaching out. How can we help you today?' },
      { id: '2', shortcut: '/freebie', title: 'Free Guide / Lead Magnet', message: 'Here is the free resource we discussed! Let me know what you think: ' },
      { id: '3', shortcut: '/pricing', title: 'Pricing & Packages', message: 'Our standard pricing options are tailored to your needs. Would you like a quick walkthrough?' },
    ];
    const cannedShortcuts =
      company.cannedShortcuts !== null &&
        company.cannedShortcuts !== undefined &&
        Array.isArray(company.cannedShortcuts)
        ? (company.cannedShortcuts as any[])
        : defaultShortcuts;

    return {
      customStatuses,
      customTags,
      cannedShortcuts,
      followUpStatus: 'Follow-up Due',
      config: {
        customStatuses,
        customTags,
        cannedShortcuts,
        followUpStatus: 'Follow-up Due',
      },
    };
  }

  async updatePipelineConfig(
    userCompanyId: string,
    data: {
      customStatuses?: string[];
      customTags?: string[];
      cannedShortcuts?: any[];
    },
  ) {
    if (!userCompanyId) {
      throw new ForbiddenException('User has no company assigned');
    }

    // Validate custom statuses: require at least 1 status stage
    if (data.customStatuses) {
      if (!Array.isArray(data.customStatuses) || data.customStatuses.length < 1) {
        throw new BadRequestException('At least 1 custom status stage is required (in addition to Follow-up Due).');
      }
    }

    const updated = await this.prisma.company.update({
      where: { id: userCompanyId },
      data: {
        ...(data.customStatuses !== undefined && { customStatuses: data.customStatuses }),
        ...(data.customTags !== undefined && { customTags: data.customTags }),
        ...(data.cannedShortcuts !== undefined && { cannedShortcuts: data.cannedShortcuts }),
        updatedAt: new Date(),
      },
      select: {
        customStatuses: true,
        customTags: true,
        cannedShortcuts: true,
      },
    });

    const customStatuses = (updated.customStatuses as string[]) || [];
    const customTags = (updated.customTags as string[]) || [];
    const cannedShortcuts = (updated.cannedShortcuts as any[]) || [];

    return {
      success: true,
      customStatuses,
      customTags,
      cannedShortcuts,
      followUpStatus: 'Follow-up Due',
      config: {
        customStatuses,
        customTags,
        cannedShortcuts,
        followUpStatus: 'Follow-up Due',
      },
    };
  }
}

