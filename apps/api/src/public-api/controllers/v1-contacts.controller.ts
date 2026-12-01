import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  UseGuards,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PublicApiKeyGuard } from '../guards/public-api-key.guard';
import { Public } from '../../common/decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { PrismaService } from '../../prisma/prisma.service';
import { CrmService } from '../../crm/crm.service';
import { WebhooksService } from '../../webhooks/webhooks.service';
import { V1QueryContactsDto } from '../dto/v1-query-contacts.dto';
import {
  V1CreateContactDto,
  V1UpdateContactDto,
  V1UpdateTagsDto,
  V1UpdateStatusDto,
  V1AssignContactDto,
} from '../dto/v1-contact-ops.dto';

@Controller('v1/contacts')
@Public()
@UseGuards(PublicApiKeyGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })
export class V1ContactsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crmService: CrmService,
    private readonly webhooksService: WebhooksService,
  ) {}

  private async getTargetInstagramAccount(companyId: string, requestedAccountId?: string) {
    if (requestedAccountId) {
      const account = await this.prisma.instagramAccount.findFirst({
        where: { id: requestedAccountId, companyId },
      });
      if (!account) {
        throw new NotFoundException({
          status: 'error',
          message: 'Specified Instagram account not found for this workspace',
          code: 404,
        });
      }
      return account;
    }

    const defaultAccount = await this.prisma.instagramAccount.findFirst({
      where: { companyId },
      orderBy: { connectedAt: 'asc' },
    });

    if (!defaultAccount) {
      throw new BadRequestException({
        status: 'error',
        message: 'No Instagram account connected to this workspace yet',
        code: 400,
      });
    }

    return defaultAccount;
  }

  private formatSubscriber(profile: any, assignedTo: any = null) {
    return {
      id: profile.id,
      ig_username: profile.username,
      ig_id: profile.instagramUserId,
      name: profile.fullName || profile.username,
      email: profile.email,
      phone: profile.phone,
      followers_count: profile.followersCount,
      following_count: profile.followingCount,
      qualification_score: profile.qualificationScore,
      qualification_summary: profile.qualificationSummary,
      is_qualified: profile.isQualified,
      status: profile.status || 'New',
      tags: Array.isArray(profile.tags) ? profile.tags : [],
      assigned_to: assignedTo,
      last_interaction: profile.updatedAt || profile.createdAt,
      created_at: profile.createdAt,
    };
  }

  @Get()
  async listContacts(@Req() req: any, @Query() query: V1QueryContactsDto) {
    const igAccount = await this.getTargetInstagramAccount(req.companyId);

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    const where: any = {
      instagramAccountId: igAccount.id,
    };

    if (query.search) {
      where.OR = [
        { username: { contains: query.search, mode: 'insensitive' } },
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.tag) {
      where.tags = { array_contains: [query.tag] };
    }

    if (query.qualified !== undefined) {
      where.isQualified = query.qualified === 'true';
    }

    if (query.minScore !== undefined || query.maxScore !== undefined) {
      where.qualificationScore = {};
      if (query.minScore !== undefined) where.qualificationScore.gte = Number(query.minScore);
      if (query.maxScore !== undefined) where.qualificationScore.lte = Number(query.maxScore);
    }

    if (query.createdAfter) {
      const d = new Date(query.createdAfter);
      if (!isNaN(d.getTime())) where.createdAt = { gte: d };
    }

    if (query.updatedAfter) {
      const d = new Date(query.updatedAfter);
      if (!isNaN(d.getTime())) where.updatedAt = { gte: d };
    }

    const orderBy: any =
      query.sortBy === 'oldest'
        ? { createdAt: 'asc' }
        : query.sortBy === 'score_desc'
        ? { qualificationScore: 'desc' }
        : query.sortBy === 'updated'
        ? { updatedAt: 'desc' }
        : { createdAt: 'desc' };

    const [profiles, total] = await Promise.all([
      this.prisma.instagramUserProfile.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.instagramUserProfile.count({ where }),
    ]);

    const participantIds = profiles.map((p) => p.instagramUserId);
    const convs = participantIds.length > 0
      ? await this.prisma.conversation.findMany({
          where: {
            instagramAccountId: igAccount.id,
            participantId: { in: participantIds },
          },
          select: {
            participantId: true,
            assignedTo: { select: { id: true, name: true, email: true, role: true } },
          },
        })
      : [];
    const assignedMap = new Map(convs.map((c) => [c.participantId, c.assignedTo || null]));

    return {
      status: 'success',
      data: profiles.map((p) => this.formatSubscriber(p, assignedMap.get(p.instagramUserId) || null)),
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    };
  }

  @Get('find')
  async findContact(
    @Req() req: any,
    @Query('username') username?: string,
    @Query('email') email?: string,
    @Query('phone') phone?: string,
  ) {
    const igAccount = await this.getTargetInstagramAccount(req.companyId);

    if (!username && !email && !phone) {
      throw new BadRequestException({
        status: 'error',
        message: 'Must provide either username, email, or phone parameter',
        code: 400,
      });
    }

    const where: any = { instagramAccountId: igAccount.id };

    if (username) {
      const cleanUsername = username.replace(/^@/, '').trim();
      where.username = { equals: cleanUsername, mode: 'insensitive' };
    } else if (email) {
      where.email = { equals: email.trim(), mode: 'insensitive' };
    } else if (phone) {
      where.phone = { equals: phone.trim() };
    }

    const profile = await this.prisma.instagramUserProfile.findFirst({
      where,
    });

    if (!profile) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const conv = await this.prisma.conversation.findFirst({
      where: {
        instagramAccountId: profile.instagramAccountId,
        participantId: profile.instagramUserId,
      },
      select: {
        assignedTo: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    return {
      status: 'success',
      data: this.formatSubscriber(profile, conv?.assignedTo || null),
    };
  }

  @Get('team')
  async listTeamMembers(@Req() req: any) {
    const members = await this.prisma.user.findMany({
      where: {
        companyId: req.companyId,
        role: { in: ['OWNER', 'ADMIN', 'MAINTAINER'] },
      },
      select: { id: true, name: true, email: true, role: true },
      orderBy: { createdAt: 'asc' },
    });

    return {
      status: 'success',
      data: members,
    };
  }

  @Get(':id')
  async getContact(@Req() req: any, @Param('id') id: string) {
    const profile = await this.prisma.instagramUserProfile.findFirst({
      where: {
        id,
        instagramAccount: { companyId: req.companyId },
      },
    });

    if (!profile) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const conv = await this.prisma.conversation.findFirst({
      where: {
        instagramAccountId: profile.instagramAccountId,
        participantId: profile.instagramUserId,
      },
      select: {
        assignedTo: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    return {
      status: 'success',
      data: this.formatSubscriber(profile, conv?.assignedTo || null),
    };
  }

  @Post()
  async createSubscriber(@Req() req: any, @Body() dto: V1CreateContactDto) {
    const igAccount = await this.getTargetInstagramAccount(req.companyId);

    const cleanUsername = dto.username ? dto.username.replace(/^@/, '').trim() : null;
    const placeholderUserId = `ext_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const profile = await this.prisma.instagramUserProfile.create({
      data: {
        instagramAccountId: igAccount.id,
        instagramUserId: placeholderUserId,
        username: cleanUsername,
        fullName: dto.name || cleanUsername,
        email: dto.email,
        phone: dto.phone,
        status: dto.status || 'New',
        tags: dto.tags || [],
      },
    });

    if (dto.email || dto.phone) {
      this.webhooksService.dispatch(req.companyId, 'contact.info_captured', {
        contactId: profile.id,
        username: profile.username,
        email: profile.email,
        phone: profile.phone,
      });
    }

    return {
      status: 'success',
      data: this.formatSubscriber(profile),
    };
  }

  @Patch(':id')
  async updateSubscriber(@Req() req: any, @Param('id') id: string, @Body() dto: V1UpdateContactDto) {
    const existing = await this.prisma.instagramUserProfile.findFirst({
      where: { id, instagramAccount: { companyId: req.companyId } },
    });

    if (!existing) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const dataToUpdate: any = {};
    if (dto.name !== undefined) dataToUpdate.fullName = dto.name;
    if (dto.email !== undefined) dataToUpdate.email = dto.email;
    if (dto.phone !== undefined) dataToUpdate.phone = dto.phone;
    if (dto.status !== undefined) dataToUpdate.status = dto.status;
    if (dto.tags !== undefined) dataToUpdate.tags = dto.tags;

    const updated = await this.prisma.instagramUserProfile.update({
      where: { id },
      data: dataToUpdate,
    });

    if ((dto.email && dto.email !== existing.email) || (dto.phone && dto.phone !== existing.phone)) {
      this.webhooksService.dispatch(req.companyId, 'contact.info_captured', {
        contactId: updated.id,
        username: updated.username,
        email: updated.email,
        phone: updated.phone,
      });
    }

    if (dto.status && dto.status.toLowerCase().includes('qualif') && existing.status !== dto.status) {
      this.webhooksService.dispatch(req.companyId, 'lead.qualified', {
        contactId: updated.id,
        username: updated.username,
        status: updated.status,
      });
    }

    return {
      status: 'success',
      data: this.formatSubscriber(updated),
    };
  }

  @Post(':id/tags')
  async addTagsToSubscriber(@Req() req: any, @Param('id') id: string, @Body() dto: V1UpdateTagsDto) {
    const existing = await this.prisma.instagramUserProfile.findFirst({
      where: { id, instagramAccount: { companyId: req.companyId } },
    });

    if (!existing) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const currentTags = Array.isArray(existing.tags) ? (existing.tags as string[]) : [];
    const newTags = Array.from(new Set([...currentTags, ...dto.tags]));

    const updated = await this.prisma.instagramUserProfile.update({
      where: { id },
      data: { tags: newTags },
    });

    return {
      status: 'success',
      data: this.formatSubscriber(updated),
    };
  }

  @Delete(':id/tags/:name')
  async removeTagFromSubscriber(
    @Req() req: any,
    @Param('id') id: string,
    @Param('name') name: string,
  ) {
    const existing = await this.prisma.instagramUserProfile.findFirst({
      where: { id, instagramAccount: { companyId: req.companyId } },
    });

    if (!existing) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const targetTag = decodeURIComponent(name).trim();
    const currentTags = Array.isArray(existing.tags) ? (existing.tags as string[]) : [];
    const newTags = currentTags.filter((t) => t !== targetTag);

    const updated = await this.prisma.instagramUserProfile.update({
      where: { id },
      data: { tags: newTags },
    });

    return {
      status: 'success',
      data: this.formatSubscriber(updated),
    };
  }

  @Post(':id/status')
  async updateSubscriberStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: V1UpdateStatusDto,
  ) {
    const existing = await this.prisma.instagramUserProfile.findFirst({
      where: { id, instagramAccount: { companyId: req.companyId } },
    });

    if (!existing) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const updated = await this.prisma.instagramUserProfile.update({
      where: { id },
      data: { status: dto.status },
    });

    if (dto.status.toLowerCase().includes('qualif') && existing.status !== dto.status) {
      this.webhooksService.dispatch(req.companyId, 'lead.qualified', {
        contactId: updated.id,
        username: updated.username,
        status: updated.status,
      });
    }

    return {
      status: 'success',
      data: this.formatSubscriber(updated),
    };
  }

  @Post(':id/assign')
  async assignContact(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: V1AssignContactDto,
  ) {
    const profile = await this.prisma.instagramUserProfile.findFirst({
      where: { id, instagramAccount: { companyId: req.companyId } },
    });

    if (!profile) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    let assignee: { id: string; name: string | null; email: string; role: string } | null = null;
    if (dto.assignedToUserId) {
      const member = await this.prisma.user.findUnique({
        where: { id: dto.assignedToUserId },
        select: { id: true, name: true, email: true, role: true, companyId: true },
      });
      if (!member || member.companyId !== req.companyId) {
        throw new NotFoundException({
          status: 'error',
          message: 'Target teammate not found in this workspace',
          code: 404,
        });
      }
      if (member.role === 'VIEWER') {
        throw new BadRequestException({
          status: 'error',
          message: 'Viewers cannot be assigned to contacts',
          code: 400,
        });
      }
      assignee = { id: member.id, name: member.name, email: member.email, role: member.role };
    }

    const assignedAt = assignee ? new Date() : null;
    const updated = await this.prisma.conversation.updateMany({
      where: {
        instagramAccountId: profile.instagramAccountId,
        participantId: profile.instagramUserId,
      },
      data: {
        assignedToUserId: assignee ? assignee.id : null,
        assignedAt,
        ...(assignee ? { isAiActive: false } : {}),
      },
    });

    if (updated.count === 0 && assignee) {
      await this.prisma.conversation.create({
        data: {
          instagramAccountId: profile.instagramAccountId,
          participantId: profile.instagramUserId,
          participantUsername: profile.username,
          assignedToUserId: assignee.id,
          assignedAt,
          isAiActive: false,
          lastMessageAt: new Date(),
        },
      });
    }

    this.webhooksService.dispatch(req.companyId, 'conversation.assigned', {
      contactId: profile.id,
      username: profile.username,
      assignedToUserId: assignee ? assignee.id : null,
      assignedTo: assignee,
    });

    return {
      status: 'success',
      data: this.formatSubscriber(profile, assignee),
    };
  }

  @Get(':id/messages')
  async getContactMessages(
    @Req() req: any,
    @Param('id') id: string,
    @Query('limit') limitRaw?: string,
  ) {
    const profile = await this.prisma.instagramUserProfile.findFirst({
      where: {
        id,
        instagramAccount: { companyId: req.companyId },
      },
    });

    if (!profile) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const limit = Math.min(100, Math.max(1, Number(limitRaw) || 50));
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        instagramAccountId: profile.instagramAccountId,
        participantId: profile.instagramUserId,
      },
      include: {
        messages: {
          orderBy: { sentAt: 'desc' },
          take: limit,
        },
      },
    });

    return {
      status: 'success',
      data: {
        contact_id: profile.id,
        conversation_id: conversation?.id || null,
        is_ai_active: conversation?.isAiActive ?? null,
        funnel_stage: conversation?.currentFunnelStage || profile.status || 'New',
        messages: (conversation?.messages || []).reverse().map((m) => ({
          id: m.id,
          direction: m.direction,
          message_type: m.messageType,
          content: m.content,
          sent_at: m.sentAt,
        })),
      },
    };
  }

  @Get(':id/executions')
  async getContactExecutions(
    @Req() req: any,
    @Param('id') id: string,
    @Query('limit') limitRaw?: string,
  ) {
    const profile = await this.prisma.instagramUserProfile.findFirst({
      where: {
        id,
        instagramAccount: { companyId: req.companyId },
      },
    });

    if (!profile) {
      throw new NotFoundException({
        status: 'error',
        message: 'Contact not found',
        code: 404,
      });
    }

    const limit = Math.min(100, Math.max(1, Number(limitRaw) || 25));
    const executions = await this.prisma.automationExecution.findMany({
      where: {
        instagramUserId: profile.instagramUserId,
        automation: { folder: { instagramAccount: { companyId: req.companyId } } },
      },
      include: {
        automation: { select: { id: true, name: true, triggerType: true } },
      },
      orderBy: { startedAt: 'desc' },
      take: limit,
    });

    return {
      status: 'success',
      data: executions.map((ex) => ({
        id: ex.id,
        automation_id: ex.automationId,
        automation_name: ex.automation?.name,
        trigger_type: ex.automation?.triggerType,
        status: ex.status,
        current_node_id: ex.currentNodeId,
        started_at: ex.startedAt,
        completed_at: ex.completedAt,
        error: ex.errorMessage,
      })),
    };
  }
}
