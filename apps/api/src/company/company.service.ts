import * as path from 'path';
import * as dotenv from 'dotenv';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  Optional,
  Logger,
} from '@nestjs/common';
import { AiConnectorsService } from '../ai-connectors/ai-connectors.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import {
  DEFAULT_PROFILE_SCORING_PROMPT,
  DEFAULT_SALES_PROMPT,
  SYSTEM_GUARDRAIL_LAYER,
  HUMAN_VOICE_LAYER,
} from './constants/default-prompts';
import { sanitizeDmOutput, extractAllowedUrlsFromAssets } from '@instance/ai-connectors';

export function slugifyCompanyName(name: string): string {
  return (
    name
      ?.toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'company'
  );
}

export function buildCompanyDashboardPath(company: {
  companyId: string;
  name?: string;
  dashboardKey?: string;
}): string {
  return `/dashboard/${company.companyId}`;
}

@Injectable()
export class CompanyService {
  private readonly logger = new Logger(CompanyService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly aiConnectorsService?: AiConnectorsService,
  ) { }

  private generateCompanyId(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 15; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private async generateUniqueCompanyId(): Promise<string> {
    let companyId = '';
    let exists = true;
    let attempts = 0;
    const maxAttempts = 10;

    while (exists && attempts < maxAttempts) {
      companyId = this.generateCompanyId();
      const existing = await this.prisma.company.findUnique({
        where: { companyId },
      });
      if (!existing) {
        exists = false;
      }
      attempts++;
    }

    if (exists) {
      throw new Error('Failed to generate unique company ID');
    }

    return companyId;
  }

  async getCompany(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user?.company) {
      throw new NotFoundException('Company not found');
    }

    return user.company;
  }

  async createCompany(userId: string, data: CreateCompanyDto) {
    if (!data.name) {
      throw new BadRequestException('Company name is required');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (user?.company && data.createNewAccount !== true) {
      throw new BadRequestException('User already has a company');
    }

    const companyId = await this.generateUniqueCompanyId();

    const company = await this.prisma.company.create({
      data: {
        name: data.name,
        companyId,
        instagramHandle: data.instagramHandle || null,
        ownerId: userId,
        ownerName: data.ownerName || null,
        ownerRole: data.ownerRole || null,
        numberOfEmployees: data.numberOfEmployees
          ? Number(data.numberOfEmployees)
          : null,
        websiteUrl: data.websiteUrl || null,
        companyEmail: data.companyEmail || null,
        companyImage: data.companyImage || null,
        companyDescription: data.companyDescription || null,
        customSalesPrompt: data.customSalesPrompt || null,
        setupComplete: data.setupComplete === true,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        companyId: company.id,
        role: 'OWNER',
      },
    });

    return company;
  }

  async saveProgress(userId: string, data: UpdateCompanyDto) {
    try {
      const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.company && data.createNewAccount !== true) {
      if (user.role && !['OWNER', 'ADMIN'].includes(user.role)) {
        throw new ForbiddenException('Access denied: Requires OWNER or ADMIN role');
      }
      if (user.companyId !== user.company.id) {
        throw new ForbiddenException('Unauthorized: Company mismatch');
      }

      const company = await this.prisma.company.update({
        where: { id: user.company.id },
        data: {
          name: data.name || user.company.name,
          instagramHandle:
            data.instagramHandle !== undefined
              ? data.instagramHandle
              : user.company.instagramHandle,
          ownerName:
            data.ownerName !== undefined
              ? data.ownerName
              : user.company.ownerName,
          ownerRole:
            data.ownerRole !== undefined
              ? data.ownerRole
              : user.company.ownerRole,
          numberOfEmployees:
            data.numberOfEmployees !== undefined
              ? Number(data.numberOfEmployees)
              : user.company.numberOfEmployees,
          websiteUrl:
            data.websiteUrl !== undefined
              ? data.websiteUrl
              : user.company.websiteUrl,
          companyEmail:
            data.companyEmail !== undefined
              ? data.companyEmail
              : user.company.companyEmail,
          companyImage:
            data.companyImage !== undefined
              ? data.companyImage
              : user.company.companyImage,
          companyDescription:
            data.companyDescription !== undefined
              ? data.companyDescription
              : user.company.companyDescription,
          customSalesPrompt:
            data.customSalesPrompt !== undefined
              ? data.customSalesPrompt
              : user.company.customSalesPrompt,
          setupComplete: data.setupComplete === true ? true : undefined,
        },
      });

      return { success: true, company };
    } else {
      if (!data.name) {
        throw new BadRequestException('Company name is required');
      }

      const companyId = await this.generateUniqueCompanyId();

      const company = await this.prisma.company.create({
        data: {
          name: data.name,
          companyId,
          instagramHandle: data.instagramHandle || null,
          ownerId: userId,
          ownerName: data.ownerName || null,
          ownerRole: data.ownerRole || null,
          numberOfEmployees: data.numberOfEmployees
            ? Number(data.numberOfEmployees)
            : null,
          websiteUrl: data.websiteUrl || null,
          companyEmail: data.companyEmail || null,
          companyImage: data.companyImage || null,
          companyDescription: data.companyDescription || null,
          customSalesPrompt: data.customSalesPrompt || null,
          setupComplete: data.setupComplete === true,
        },
      });

      await this.prisma.user.update({
        where: { id: userId },
        data: {
          companyId: company.id,
          role: 'OWNER',
        },
      });

      return { success: true, company };
    }
    } catch (error) {
      this.logger.error(`Error saving company progress for user ${userId}:`, error);
      throw error;
    }
  }

  async getPrompts(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user?.company) {
      throw new NotFoundException('Company not found');
    }

    const companyId = user.company.id;

    let profilePrompt = await this.prisma.profileScoringPrompt.findUnique({
      where: { companyId },
    });

    if (!profilePrompt) {
      profilePrompt = await this.prisma.profileScoringPrompt.create({
        data: {
          companyId,
          profileScoringPrompt: DEFAULT_PROFILE_SCORING_PROMPT,
        },
      });
    }

    let salesPrompt = await this.prisma.salesPrompt.findUnique({
      where: { companyId },
    });

    if (!salesPrompt) {
      salesPrompt = await this.prisma.salesPrompt.create({
        data: {
          companyId,
          salesPrompt: DEFAULT_SALES_PROMPT,
        },
      });
    }

    return {
      profileScoringPrompt: profilePrompt.profileScoringPrompt,
      salesPrompt: salesPrompt.salesPrompt,
    };
  }

  async getSalesPrompt(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user?.company) {
      throw new NotFoundException('Company not found');
    }

    const companyId = user.company.id;

    let prompt = await this.prisma.salesPrompt.findUnique({
      where: { companyId },
      select: { salesPrompt: true },
    });

    if (!prompt) {
      prompt = await this.prisma.salesPrompt.create({
        data: {
          companyId,
          salesPrompt: DEFAULT_SALES_PROMPT,
        },
        select: { salesPrompt: true },
      });
    }

    try {
      const parsed = JSON.parse(prompt.salesPrompt);
      if (parsed && typeof parsed === 'object' && parsed.salesPrompt) {
        return parsed;
      }
    } catch {
      // Plain text prompt string
    }

    return { salesPrompt: prompt.salesPrompt };
  }

  async updateSalesPrompt(userId: string, data: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user?.company) {
      throw new NotFoundException('Company not found');
    }

    if (user.role && !['OWNER', 'ADMIN'].includes(user.role)) {
      throw new ForbiddenException('Access denied: Requires OWNER or ADMIN role');
    }

    let payloadString = '';
    let promptString = '';

    if (typeof data === 'string') {
      promptString = data;
      payloadString = data;
    } else if (typeof data === 'object' && data !== null) {
      let existingConfig: any = {};
      try {
        const existingRecord = await this.prisma.salesPrompt.findUnique({
          where: { companyId: user.company.id },
          select: { salesPrompt: true },
        });
        if (existingRecord?.salesPrompt) {
          existingConfig = JSON.parse(existingRecord.salesPrompt);
        }
      } catch { }

      promptString = data.salesPrompt || data.prompt || data.customSalesPrompt || existingConfig.salesPrompt || '';
      payloadString = JSON.stringify({
        salesPrompt: promptString,
        autoAiForNewLeads: data.autoAiForNewLeads !== undefined ? Boolean(data.autoAiForNewLeads) : (existingConfig.autoAiForNewLeads ?? false),
        profileContext: data.profileContext || existingConfig.profileContext || {
          enabled: true,
          includeBio: true,
          includeFollowers: true,
          includeAccountType: true,
          includeWebsite: true,
          includeFullName: true,
          includeUsername: true,
        },
        masterAssets: data.masterAssets || existingConfig.masterAssets || {},
        followUpSequence: data.followUpSequence || existingConfig.followUpSequence || { enabled: false, steps: [] },
        safetyMessageCap: data.safetyMessageCap ?? existingConfig.safetyMessageCap ?? 20,
        contactCapturePolicy: data.contactCapturePolicy || existingConfig.contactCapturePolicy || 'BOTH',
        targetAudienceListId: data.targetAudienceListId !== undefined ? data.targetAudienceListId : (existingConfig.targetAudienceListId || null),
        emailConnectorId: data.emailConnectorId !== undefined ? data.emailConnectorId : (existingConfig.emailConnectorId || null),
        targetProviderListId: data.targetProviderListId !== undefined ? data.targetProviderListId : (existingConfig.targetProviderListId || null),
        fallbackStrategy: data.fallbackStrategy !== undefined ? data.fallbackStrategy : (existingConfig.fallbackStrategy || null),
        exitIntent: data.exitIntent !== undefined ? data.exitIntent : existingConfig.exitIntent,
        vipEscalation: data.vipEscalation !== undefined ? data.vipEscalation : existingConfig.vipEscalation,
        objectionPlaybook: data.objectionPlaybook !== undefined ? data.objectionPlaybook : existingConfig.objectionPlaybook,
      });
    }

    const updated = await this.prisma.salesPrompt.upsert({
      where: { companyId: user.company.id },
      create: {
        companyId: user.company.id,
        salesPrompt: payloadString,
      },
      update: {
        salesPrompt: payloadString,
      },
    });

    await this.prisma.company.update({
      where: { id: user.company.id },
      data: { customSalesPrompt: promptString },
    });

    return {
      message: 'Sales prompt updated successfully',
      salesPrompt: promptString,
    };
  }

  async updateProfileScoringPrompt(userId: string, profileScoringPrompt: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user?.company) {
      throw new NotFoundException('Company not found');
    }

    if (user.role && !['OWNER', 'ADMIN'].includes(user.role)) {
      throw new ForbiddenException('Access denied: Requires OWNER or ADMIN role');
    }

    const updated = await this.prisma.profileScoringPrompt.upsert({
      where: { companyId: user.company.id },
      create: {
        companyId: user.company.id,
        profileScoringPrompt,
      },
      update: {
        profileScoringPrompt,
      },
    });

    return {
      message: 'Profile scoring prompt updated successfully',
      profileScoringPrompt: updated.profileScoringPrompt,
    };
  }

  async getUserAccounts(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { companyId: true, email: true, role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userEmail = user.email ? user.email.toLowerCase().trim() : '';

    const companies = await this.prisma.company.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { users: { some: { id: userId } } },
          ...(userEmail
            ? [
              {
                invitations: {
                  some: {
                    email: userEmail,
                    acceptedAt: { not: null },
                  },
                },
              },
            ]
            : []),
        ],
      },
      select: {
        id: true,
        name: true,
        companyId: true,
        dashboardKey: true,
        setupComplete: true,
        ownerId: true,
        invitations: userEmail
          ? {
            where: {
              email: userEmail,
              acceptedAt: { not: null },
            },
            select: {
              role: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 1,
          }
          : false,
      },
      orderBy: { createdAt: 'asc' },
    });

    const accounts = companies.map((company) => {
      const isOwner = company.ownerId === userId;
      let role = 'VIEWER';
      if (isOwner) {
        role = 'OWNER';
      } else if (company.invitations && company.invitations.length > 0) {
        role = company.invitations[0].role;
      } else if (company.id === user.companyId && user.role) {
        role = user.role;
      }

      return {
        id: company.id,
        name: company.name,
        companyId: company.companyId,
        dashboardKey: company.dashboardKey,
        setupComplete: company.setupComplete,
        path: buildCompanyDashboardPath(company),
        role,
        isOwner,
      };
    });

    return {
      activeCompanyId: user.companyId || null,
      accounts,
    };
  }

  async switchAccount(userId: string, targetCompanyId: string) {
    if (!targetCompanyId) {
      throw new BadRequestException('companyId is required');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true, companyId: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userEmail = user.email ? user.email.toLowerCase().trim() : '';

    const company = await this.prisma.company.findFirst({
      where: {
        AND: [
          {
            OR: [
              { id: targetCompanyId },
              { companyId: targetCompanyId },
            ],
          },
          {
            OR: [
              { ownerId: userId },
              { users: { some: { id: userId } } },
              ...(userEmail
                ? [
                  {
                    invitations: {
                      some: {
                        email: userEmail,
                        acceptedAt: { not: null },
                      },
                    },
                  },
                ]
                : []),
            ],
          },
        ],
      },
      select: {
        id: true,
        name: true,
        companyId: true,
        dashboardKey: true,
        ownerId: true,
        invitations: userEmail
          ? {
            where: {
              email: userEmail,
              acceptedAt: { not: null },
            },
            select: {
              role: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 1,
          }
          : false,
      },
    });

    if (!company) {
      throw new NotFoundException('Account not found or access denied');
    }

    const isOwner = company.ownerId === userId;
    let targetRole: any = 'VIEWER';
    if (isOwner) {
      targetRole = 'OWNER';
    } else if (company.invitations && company.invitations.length > 0) {
      targetRole = company.invitations[0].role;
    } else if (company.id === user.companyId && user.role) {
      targetRole = user.role;
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        companyId: company.id,
        role: targetRole,
      },
    });

    return {
      success: true,
      path: buildCompanyDashboardPath(company),
      companyId: company.id,
      role: targetRole,
    };
  }

  async getTeamMembers(companyId: string) {
    if (!companyId) {
      throw new BadRequestException('User has no company assigned');
    }

    const teamMembers = await this.prisma.user.findMany({
      where: { companyId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return teamMembers;
  }

  async getTeamSettings(companyId: string) {
    if (!companyId) {
      throw new BadRequestException('User has no company assigned');
    }

    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { restrictMaintainerToAssigned: true },
    });

    return {
      restrictMaintainerToAssigned: Boolean(company?.restrictMaintainerToAssigned),
    };
  }

  async updateTeamSettings(currentUser: any, restrictMaintainerToAssigned: boolean) {
    if (!['OWNER', 'ADMIN'].includes(currentUser?.role)) {
      throw new ForbiddenException('Only owners and admins can update team settings');
    }
    if (!currentUser?.companyId) {
      throw new BadRequestException('User has no company assigned');
    }

    const updated = await this.prisma.company.update({
      where: { id: currentUser.companyId },
      data: { restrictMaintainerToAssigned: Boolean(restrictMaintainerToAssigned) },
      select: { restrictMaintainerToAssigned: true },
    });

    return { restrictMaintainerToAssigned: updated.restrictMaintainerToAssigned };
  }

  async updateTeamMemberRole(
    currentUser: any,
    targetUserId: string,
    role: 'ADMIN' | 'MAINTAINER' | 'VIEWER',
  ) {
    if (!['OWNER', 'ADMIN'].includes(currentUser?.role)) {
      throw new ForbiddenException('Only owners and admins can change member roles');
    }
    if (!['ADMIN', 'MAINTAINER', 'VIEWER'].includes(role)) {
      throw new BadRequestException('Role must be ADMIN, MAINTAINER, or VIEWER');
    }
    if (currentUser.id === targetUserId) {
      throw new BadRequestException('You cannot change your own role');
    }

    const target = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, companyId: true, role: true },
    });

    if (!target || target.companyId !== currentUser.companyId) {
      throw new NotFoundException('Team member not found');
    }
    if (target.role === 'OWNER') {
      throw new ForbiddenException('Cannot change the role of the workspace owner');
    }

    return this.prisma.user.update({
      where: { id: targetUserId },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  async removeTeamMember(currentUser: any, targetUserId: string) {
    if (!['OWNER', 'ADMIN'].includes(currentUser?.role)) {
      throw new ForbiddenException('Only owners and admins can remove team members');
    }
    if (currentUser.id === targetUserId) {
      throw new BadRequestException('You cannot remove yourself from the workspace');
    }

    const target = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, companyId: true, role: true },
    });

    if (!target || target.companyId !== currentUser.companyId) {
      throw new NotFoundException('Team member not found');
    }
    if (target.role === 'OWNER') {
      throw new ForbiddenException('Cannot remove the workspace owner');
    }

    // Unassign open/archived conversations owned by the departing member
    await this.prisma.conversation.updateMany({
      where: {
        assignedToUserId: targetUserId,
        instagramAccount: { companyId: currentUser.companyId },
      },
      data: { assignedToUserId: null, assignedAt: null },
    });

    await this.prisma.user.update({
      where: { id: targetUserId },
      data: { companyId: null, role: 'VIEWER' },
    });

    return { success: true };
  }

  async simulateSalesPrompt(userId: string, dto: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });
    if (!user?.company) {
      throw new NotFoundException('Company not found');
    }

    const companyId = user.company.id;
    const companyName = user.company.name;

    let settings: any = {};
    if (dto.draftSettings && typeof dto.draftSettings === 'object') {
      settings = dto.draftSettings;
    } else {
      const rec = await this.prisma.salesPrompt.findUnique({
        where: { companyId },
        select: { salesPrompt: true },
      });
      if (rec?.salesPrompt) {
        try {
          settings = JSON.parse(rec.salesPrompt);
        } catch {
          settings = { salesPrompt: rec.salesPrompt };
        }
      }
    }

    const lower = (dto.message || '').toLowerCase().trim();
    let detectedIntent = 'General Inbound';
    let recommendedRoute = 'Continue Autonomous DM';
    let deployedLink = '';
    let appliedPlaybook = 'Standard Qualification Directive';

    // 1. Check Exit Intent
    const exitConfig = settings.exitIntent || {};
    const exitKeywords = Array.isArray(exitConfig.keywords) && exitConfig.keywords.length > 0
      ? exitConfig.keywords
      : ['stop', 'unsubscribe', 'not interested', 'cancel', 'remove me'];
    if (exitConfig.enabled !== false && exitKeywords.some((kw: string) => lower.includes(kw.toLowerCase().trim()))) {
      return {
        reply: exitConfig.exitMessage || 'Understood! I will make sure our team does not reach out again. Wishing you all the best!',
        telemetry: {
          activeSetup: 'Global Sales Prompt',
          detectedIntent: 'Exit Intent / Unsubscribe',
          deployedLink: '',
          recommendedRoute: 'Disable AI & Cancel Follow-Ups',
          appliedPlaybook: 'Exit Intent Safe Sign-Off',
          latencyMs: 120,
        },
      };
    }

    // 2. Check VIP Intent
    const vipConfig = settings.vipEscalation || {};
    const vipKeywords = Array.isArray(vipConfig.keywords) && vipConfig.keywords.length > 0
      ? vipConfig.keywords
      : ['wire', 'invoice', 'enterprise', 'custom contract', 'ready to pay'];
    if (vipConfig.enabled !== false && vipKeywords.some((kw: string) => lower.includes(kw.toLowerCase().trim()))) {
      return {
        reply: vipConfig.bridgeMessage || 'That sounds fantastic! Since this is a high-priority account request, I am notifying our team right now.',
        telemetry: {
          activeSetup: 'Global Sales Prompt',
          detectedIntent: 'VIP Intent Escalation',
          deployedLink: '',
          recommendedRoute: 'Pause AI & Transfer Custody to Closer',
          appliedPlaybook: 'VIP Escalation Protocol',
          latencyMs: 140,
        },
      };
    }

    // 3. Full Objection Playbook Injection
    let objectionPlaybookStr = '';
    const objConfig = settings.objectionPlaybook || {};
    const objItems = Array.isArray(objConfig.items) ? objConfig.items : [];
    if (objConfig.enabled !== false && objItems.length > 0) {
      objectionPlaybookStr = `\nApproved Objection Playbook & FAQ Counter-Bank:\n${objItems
        .map(
          (item: any) =>
            `- When prospect objects/asks: "${item.question || item.objection || ''}" -> Approved Answer: "${item.answer || item.counterPrompt || ''}"${item.assetUrl || item.resourceLink ? ` (Linked Asset: ${item.assetUrl || item.resourceLink})` : ''}`,
        )
        .join('\n')}\nGuidance: When prospect raises any objection matching the counter-bank above, strictly prioritize the approved answer and linked asset.\n`;

      for (const item of objItems) {
        const q = (item.question || item.objection || '').toLowerCase().trim();
        if (q && (lower.includes(q) || q.split(/\s+/).some((w: string) => w.length > 4 && lower.includes(w)))) {
          detectedIntent = `Objection: ${item.question || item.objection}`;
          appliedPlaybook = 'Approved FAQ Counter-Bank';
          recommendedRoute = 'Deploy Counter Rebuttal';
          if (item.assetUrl || item.resourceLink) {
            deployedLink = item.assetUrl || item.resourceLink;
          }
          break;
        }
      }
    }

    // 4. Select Prompt
    let promptText = settings.nodePrompt || settings.prompt || settings.salesPrompt || 'You are a consultative sales assistant.';

    promptText = promptText
      .replace(/\{name\}/gi, () => 'Alex')
      .replace(/\{username\}/gi, () => '@alex_prospect');

    // 5. Full Library Assets Injection
    const assets = settings.masterAssets || settings.assets || {};
    const assetParts: string[] = [];

    const videosList = Array.isArray(assets.videos) ? assets.videos : [];
    if (videosList.length > 0) {
      for (const v of videosList) {
        if (v?.url) {
          assetParts.push(`- Video Walkthrough [${v.title || 'Explainer'}]: ${v.url} (${v.description || 'Product demo or explainer video'})`);
        }
      }
    } else {
      const videoUrl = assets.videoWalkthroughUrl || assets.videoUrl || assets.video?.url;
      if (videoUrl) {
        assetParts.push(`- Video Walkthrough: ${videoUrl} (${assets.videoDescription || assets.video?.description || 'Explainer or demo video'})`);
      }
    }

    const images = Array.isArray(assets.imageGallery) ? assets.imageGallery : (Array.isArray(assets.images) ? assets.images : []);
    for (const img of images) {
      if (img?.url) {
        assetParts.push(`- Image [${img.title || img.name || 'Showcase'}]: ${img.url} (${img.description || assets.imagesDescription || 'Showcase image'})`);
      }
    }

    const voiceNotes = Array.isArray(assets.voiceNotes) ? assets.voiceNotes : [];
    for (const vn of voiceNotes) {
      if (vn?.url) {
        assetParts.push(`- Voice Note [${vn.title || vn.name || 'Audio Memo'}]: ${vn.url} (${vn.description || assets.voiceDescription || 'Audio message'})`);
      }
    }

    const testimonials = Array.isArray(assets.testimonials) ? assets.testimonials : [];
    for (const t of testimonials) {
      if (t?.url) {
        assetParts.push(`- Testimonial Proof [${t.author || t.title || t.name || 'Client'}]: ${t.url} (${t.description || assets.testimonialsDescription || 'Case study review'})`);
      }
    }

    const calendars = Array.isArray(assets.bookingCalendars) ? assets.bookingCalendars : (Array.isArray(assets.bookingLinks) ? assets.bookingLinks : []);
    for (const b of calendars) {
      if (b?.url) {
        assetParts.push(`- Booking Calendar [${b.title || 'Schedule Call'}]: ${b.url} (${b.description || 'Book a 1-on-1 session'})`);
      }
    }

    const checkouts = Array.isArray(assets.checkoutLinks) ? assets.checkoutLinks : (Array.isArray(assets.paymentLinks) ? assets.paymentLinks : []);
    for (const c of checkouts) {
      if (c?.url) {
        assetParts.push(`- Checkout Link [${c.title || 'Purchase'}]: ${c.url} ${c.price ? `(${c.price})` : ''} - ${c.description || 'Direct purchase link'}`);
      }
    }

    const customAssets = Array.isArray(assets.customAssets) ? assets.customAssets : [];
    for (const a of customAssets) {
      if (a?.url) {
        assetParts.push(`- Custom Asset [${a.title || 'Resource'}]: ${a.url} (${a.description || 'Resource'})`);
      }
    }

    let assetsContext = '';
    if (assetParts.length > 0) {
      assetsContext = `\nAvailable Assets and Links (Share relevant links ONLY when requested or appropriate):\n${assetParts.join('\n')}`;
    }

    const allowedUrls = extractAllowedUrlsFromAssets(assets, objConfig);
    const fullSystemPrompt = `${SYSTEM_GUARDRAIL_LAYER}
${HUMAN_VOICE_LAYER}
${promptText}${objectionPlaybookStr}${assetsContext}

STRICT ZERO-HALLUCINATION & LINK RESTRICTIONS:
- You are strictly forbidden from creating, inventing, guessing, or fabricating any URLs, domain names, or fake links.
- Only share a URL if it appears verbatim in the Available Assets and Links above.
- If asked for a payment link, demo video, calendar booking link, or testimonial that is NOT listed in the assets, never invent one. State warmly that you do not have that link on hand right now and offer to have the team send it or walk them through it in chat.
- Match assets to the specific product requested. Never send an unrelated product's link.

Instagram DM Formatting Rules:
- Under 200 characters per message.
- Ask only 1 question at a time.
- No markdown formatting (no bold, no bullet points).
- Friendly texting tone.`.trim();

    const messages = [
      { role: 'system', content: fullSystemPrompt },
      ...(Array.isArray(dto.history)
        ? dto.history.map((h: any) => ({ role: h.role, content: h.content }))
        : []),
      { role: 'user', content: dto.message },
    ];

    const start = Date.now();
    let reply = '';
    try {
      if (this.aiConnectorsService) {
        try {
          const res = await this.aiConnectorsService.dispatchCompletion(
            companyId,
            {
              messages,
              temperature: 0.7,
              maxTokens: 120,
            },
            undefined,
            {
              overrideRouting: Boolean(
                settings.overrideAiRouting ||
                settings.overrideProviderKey ||
                settings.overrideModelId
              ),
              overrideProviderKey: settings.overrideProviderKey,
              overrideModelId: settings.overrideModelId,
              fallbackProviderKey: settings.fallbackProviderKey,
              fallbackModelId: settings.fallbackModelId,
            }
          );
          reply = sanitizeDmOutput(res?.content || res?.text || '', { allowedUrls });
        } catch (e: any) {
          if (!process.env.GROQ_API_KEY) throw e;
        }
      }
      if (!reply && !process.env.GROQ_API_KEY) {
        try {
          dotenv.config({ path: path.resolve(process.cwd(), '.env') });
          dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
        } catch {}
      }
      if (!reply && process.env.GROQ_API_KEY) {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
            messages,
            max_tokens: 120,
          }),
        });
        if (groqRes.ok) {
          const json = await groqRes.json();
          reply = sanitizeDmOutput(json.choices?.[0]?.message?.content || '', { allowedUrls });
        } else {
          const errText = await groqRes.text().catch(() => '');
          throw new Error(`Groq API returned ${groqRes.status}: ${errText}`);
        }
      }
      if (!reply) {
        throw new Error('No AI connector or GROQ_API_KEY configured for simulator.');
      }
    } catch (error: any) {
      throw new InternalServerErrorException(
        `Simulator LLM execution failed: ${error?.message || error}`,
      );
    }

    const latencyMs = Date.now() - start;

    return {
      reply,
      telemetry: {
        activeSetup: 'Global Sales Prompt',
        detectedIntent,
        deployedLink,
        recommendedRoute,
        appliedPlaybook,
        latencyMs,
      },
    };
  }

}
