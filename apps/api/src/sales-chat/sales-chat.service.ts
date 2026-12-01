import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger, Optional } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AiConnectorsService } from '../ai-connectors/ai-connectors.service';
import { SalesChatMetaService, getGraphApiBase } from './services/sales-chat-meta.service';
import { SalesChatFollowUpService } from './services/sales-chat-follow-up.service';
import { SalesChatAiService } from './services/sales-chat-ai.service';
import { SalesChatQueryService } from './services/sales-chat-query.service';
import { WebhooksService } from '../webhooks/webhooks.service';

@Injectable()
export class SalesChatService {
  private readonly logger = new Logger(SalesChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly metaService: SalesChatMetaService,
    private readonly followUpService: SalesChatFollowUpService,
    private readonly aiService: SalesChatAiService,
    private readonly queryService: SalesChatQueryService,
    @Optional() private readonly redisService?: RedisService,
    @Optional() private readonly aiConnectorsService?: AiConnectorsService,
    @Optional() private readonly webhooksService?: WebhooksService,
  ) { }

  subscribeToChatEvents(companyId: string, handler: (event: any) => void): () => void {
    if (!this.redisService) return () => { };
    return this.redisService.subscribeToChatEvents(companyId, handler);
  }

  async shouldDeliverChatEventToUser(
    companyId: string,
    user: { id?: string; role?: string } | undefined,
    event: any,
  ): Promise<boolean> {
    if (!user || user.role !== 'MAINTAINER') return true;
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { restrictMaintainerToAssigned: true },
    });
    if (!company?.restrictMaintainerToAssigned) return true;

    const eventAssignee = event?.assignedToUserId ?? event?.conversation?.assignedToUserId;
    if (!eventAssignee) return true;
    return eventAssignee === user.id;
  }

  async publishChatEvent(companyId: string, event: any): Promise<void> {
    if (!this.redisService) return;
    await this.redisService.publishChatEvent(companyId, event);
  }

  private async assertConversationAccess(
    companyId: string,
    conversationId: string,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        instagramAccount: {
          include: {
            company: {
              select: { restrictMaintainerToAssigned: true },
            },
          },
        },
      },
    });

    if (!conversation || conversation.instagramAccount.companyId !== companyId) {
      throw new NotFoundException('Conversation not found');
    }

    if (
      user?.role === 'MAINTAINER' &&
      conversation.instagramAccount.company?.restrictMaintainerToAssigned &&
      conversation.assignedToUserId &&
      conversation.assignedToUserId !== user.id
    ) {
      throw new ForbiddenException('Access denied: This conversation is assigned to another teammate');
    }

    return conversation;
  }

  async getConversations(
    companyId: string,
    options?: {
      page?: number;
      limit?: number;
      search?: string;
      filter?: 'all' | 'qualified' | 'unqualified';
      custody?: 'all' | 'ai' | 'human';
      stage?: string;
      tag?: string;
      sortBy?: 'latest' | 'followup_due' | 'oldest';
      assignee?: string;
      archived?: 'true' | 'false';
      currentUser?: { id: string; role: string };
    },
  ) {
    return this.queryService.getConversations(companyId, options);
  }

  async getMessages(
    companyId: string,
    conversationId: string,
    options?: { limit?: number; before?: string },
    user?: { id?: string; role?: string },
  ) {
    await this.assertConversationAccess(companyId, conversationId, user);

    const limit = Math.min(100, Math.max(1, options?.limit ?? 50));
    let cursorOption: any = {};
    if (options?.before) {
      cursorOption = { cursor: { id: options.before }, skip: 1 };
    }

    const messages = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { sentAt: 'desc' },
      take: limit,
      ...cursorOption,
    });

    const mappedMessages = messages.map((m: any) => {
      const isAi = m.direction === 'OUTBOUND' && (
        m.engagementData?.authorType === 'AI_AGENT' ||
        m.engagementData?.isAiGenerated === true ||
        m.automationId === 'ai-agent' ||
        m.nodeId === 'ACTION_AI_AGENT'
      );
      return {
        ...m,
        isFromAi: isAi,
        isAiGenerated: isAi,
      };
    });

    return {
      messages: mappedMessages.reverse(),
      hasMore: messages.length === limit,
    };
  }

  async markAsRead(companyId: string, conversationId: string, user?: { id?: string; role?: string }) {
    await this.assertConversationAccess(companyId, conversationId, user);

    await this.prisma.message.updateMany({
      where: {
        conversationId,
        direction: 'INBOUND',
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return { success: true };
  }

  async sendMessage(
    companyId: string,
    conversationId: string,
    message: string,
    mediaUrl?: string,
    messageType?: string,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);

    // If message is an internal whisper note, save locally and DO NOT dispatch to Instagram
    if (messageType === 'INTERNAL_NOTE') {
      const createdWhisper = await this.prisma.message.create({
        data: {
          conversationId,
          direction: 'OUTBOUND',
          content: message,
          messageType: 'INTERNAL_NOTE',
          sentAt: new Date(),
          engagementData: {
            authorName: 'Sales Teammate',
            authorType: 'HUMAN',
            isWhisper: true,
          },
        },
      });

      const currentSummary = (conversation.engagementSummary as any) || {};
      const notesList = Array.isArray(currentSummary.internalNotes) ? currentSummary.internalNotes : [];
      notesList.push({
        id: createdWhisper.id,
        content: message,
        authorName: 'Sales Teammate',
        authorType: 'HUMAN',
        createdAt: new Date().toISOString(),
      });

      await this.prisma.conversation.update({
        where: { id: conversationId },
        data: {
          engagementSummary: {
            ...currentSummary,
            internalNotes: notesList,
            teammateNotes: message,
          },
        },
      });

      if (this.redisService) {
        this.redisService.publishChatEvent(companyId, {
          type: 'NEW_MESSAGE',
          conversationId,
          message: createdWhisper,
          conversation: {
            id: conversationId,
            lastMessageAt: createdWhisper.sentAt.toISOString(),
            lastMessage: createdWhisper,
          },
        }).catch(() => { });
      }

      return { success: true, message: createdWhisper };
    }

    // Smart Takeover Auto-pause: When human sends a message, pause AI and automations for 30 minutes, and cancel pending follow-ups
    const automationPausedUntil = new Date(Date.now() + 30 * 60 * 1000);
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        isAiActive: false,
        automationPausedUntil,
        lastMessageAt: new Date(),
      },
    });

    await this.prisma.pendingFollowUp.updateMany({
      where: {
        conversationId,
        status: 'PENDING',
      },
      data: { status: 'CANCELLED' },
    });

    // Graph API dispatch if access token is available
    let usedHumanAgentTag = false;
    if (conversation.instagramAccount.accessToken) {
      try {
        const token = conversation.instagramAccount.accessToken;
        const apiBase = getGraphApiBase(token);
        const url = `${apiBase}/me/messages`;
        const bodyPayload: any = {
          recipient: { id: conversation.participantId },
        };

        // Determine if Meta's 7-Day Human Agent Tag applies
        const lastInboundMessage = await this.prisma.message.findFirst({
          where: {
            conversationId,
            direction: 'INBOUND',
          },
          orderBy: { sentAt: 'desc' },
          select: { sentAt: true },
        });

        const nowMs = Date.now();
        const lastInboundMs = lastInboundMessage ? new Date(lastInboundMessage.sentAt).getTime() : 0;
        const hoursSinceLastInbound = lastInboundMs > 0 ? (nowMs - lastInboundMs) / (1000 * 60 * 60) : Infinity;

        // If last inbound message is older than 7 days (168 hours), Meta restricts all DM sending
        if (lastInboundMs > 0 && hoursSinceLastInbound > 168) {
          throw new BadRequestException(
            'Meta 7-day messaging window has closed. The lead last messaged more than 7 days ago. The lead must message your Instagram account first before you can reply.',
          );
        }

        // Between 24 hours and 168 hours (7 days), human operators can send with HUMAN_AGENT message tag
        if (hoursSinceLastInbound > 24 && hoursSinceLastInbound <= 168) {
          bodyPayload.messaging_type = 'MESSAGE_TAG';
          bodyPayload.tag = 'HUMAN_AGENT';
          usedHumanAgentTag = true;
        }

        // Video files are sent as link URLs in message text; Meta binary video upload is disabled.
        const isImage = Boolean(mediaUrl && /\.(jpg|jpeg|png|gif|webp)($|\?)/i.test(mediaUrl));

        if (mediaUrl && isImage) {
          bodyPayload.message = {
            attachment: {
              type: 'image',
              payload: { url: mediaUrl, is_reusable: true },
            },
          };
        } else {
          const textToSend = mediaUrl
            ? (message && message.trim() ? `${message.trim()}\n\n${mediaUrl}` : mediaUrl)
            : message;
          bodyPayload.message = { text: textToSend };
        }

        let res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(bodyPayload),
        });

        let resData = await res.json().catch(() => null);

        // Fallback / Auto-retry: If standard send failed with outside of window error (code 10)
        // and we haven't tagged it yet, retry with HUMAN_AGENT tag if <= 168 hours (7 days)
        if ((!res.ok || resData?.error) && !usedHumanAgentTag && (hoursSinceLastInbound <= 168 || lastInboundMs === 0)) {
          const rawErr = resData?.error?.message || '';
          const isWindowError = resData?.error?.code === 10 ||
            rawErr.toLowerCase().includes('outside of allowed window') ||
            rawErr.toLowerCase().includes('24-hour');

          if (isWindowError) {
            this.logger.log(`24-hour window closed for ${conversation.participantId}. Retrying with Meta HUMAN_AGENT tag...`);
            bodyPayload.messaging_type = 'MESSAGE_TAG';
            bodyPayload.tag = 'HUMAN_AGENT';
            usedHumanAgentTag = true;

            res = await fetch(url, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(bodyPayload),
            });
            resData = await res.json().catch(() => null);
          }
        }

        if (!res.ok || resData?.error) {
          const rawErr = resData?.error?.message || `Meta API failed with status ${res.status}`;
          const is24HourWindow = resData?.error?.code === 10 ||
            rawErr.toLowerCase().includes('outside of allowed window') ||
            rawErr.toLowerCase().includes('24-hour');

          let userFacingError = `Instagram DM delivery failed: ${rawErr}`;
          if (is24HourWindow) {
            userFacingError = usedHumanAgentTag
              ? 'Meta 7-day human agent window has expired or is unavailable for this conversation. The lead must message your Instagram account first.'
              : 'Meta 24-hour messaging window has closed. The lead must message your Instagram account first before you can send a standard DM.';
          }

          this.logger.warn(`Failed to dispatch DM to ${conversation.participantId}: ${userFacingError}`);
          throw new BadRequestException(userFacingError);
        }
      } catch (err) {
        if (err instanceof BadRequestException) {
          throw err;
        }
        this.logger.warn(`Failed to dispatch DM via Graph API: ${(err as Error).message}`);
        throw new BadRequestException(`Failed to dispatch DM to Instagram: ${(err as Error).message}`);
      }
    }

    const isImage = Boolean(mediaUrl && /\.(jpg|jpeg|png|gif|webp)($|\?)/i.test(mediaUrl));
    const createdMsg = await this.prisma.message.create({
      data: {
        conversationId,
        direction: 'OUTBOUND',
        content: (mediaUrl && !isImage && (!message || !message.includes(mediaUrl)))
          ? (message && message.trim() ? `${message.trim()}\n\n${mediaUrl}` : mediaUrl)
          : message,
        messageType: messageType || (isImage ? 'IMAGE' : (mediaUrl ? 'VIDEO' : 'TEXT')),
        sentAt: new Date(),
        engagementData: {
          ...(mediaUrl ? { mediaUrl } : {}),
          ...(usedHumanAgentTag ? { usedHumanAgentTag: true } : {}),
        },
      },
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: createdMsg.sentAt,
        isAiActive: false,
        automationPausedUntil,
      },
    }).catch(() => { });

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'NEW_MESSAGE',
        conversationId,
        message: createdMsg,
        conversation: {
          id: conversationId,
          lastMessageAt: createdMsg.sentAt.toISOString(),
          lastMessage: createdMsg,
          isAiActive: false,
        },
      }).catch(() => { });
    }

    return { success: true, message: createdMsg };
  }

  async suggestReply(companyId: string, conversationId: string, user?: { id?: string; role?: string }) {
    await this.assertConversationAccess(companyId, conversationId, user);
    return this.aiService.suggestReply(companyId, conversationId);
  }

  async closeDeal(
    companyId: string,
    conversationId: string,
    dealValue?: number,
    notes?: string,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);
    const safeDealValue = Number(dealValue) || 0;

    await this.prisma.instagramUserProfile.updateMany({
      where: {
        instagramAccountId: conversation.instagramAccountId,
        instagramUserId: conversation.participantId,
      },
      data: {
        status: 'Closed Won',
        isQualified: true,
      },
    });

    const existingSummary = (conversation.engagementSummary as any) || {};
    const existingNotes = existingSummary.teammateNotes || '';
    const formattedNote = notes?.trim()
      ? existingNotes
        ? `${existingNotes}\n[Deal Won: $${safeDealValue.toLocaleString()}]: ${notes.trim()}`
        : `[Deal Won: $${safeDealValue.toLocaleString()}]: ${notes.trim()}`
      : existingNotes;

    const wasAlreadyWon =
      conversation.currentFunnelStage === 'Closed Won' ||
      Boolean(existingSummary.dealClosedAt) ||
      Boolean(existingSummary.dealValue && Number(existingSummary.dealValue) > 0);

    const updatedSummary = {
      ...existingSummary,
      dealValue: safeDealValue,
      dealClosedAt: existingSummary.dealClosedAt || new Date().toISOString(),
      teammateNotes: formattedNote,
      teammateNotesUpdatedAt: new Date().toISOString(),
    };

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        currentFunnelStage: 'Closed Won',
        engagementSummary: updatedSummary,
        lastMessageAt: new Date(),
      },
    });

    if (!wasAlreadyWon) {
      try {
        await this.prisma.message.create({
          data: {
            conversationId,
            direction: 'OUTBOUND',
            messageType: 'INTERNAL_NOTE',
            content: `🏆 Deal Won: $${safeDealValue.toLocaleString()} recorded.${notes?.trim() ? ` Notes: ${notes.trim()}` : ''}`,
          },
        });
      } catch (noteErr) {
        this.logger.warn(`[SalesChat] Could not create whisper note for closed deal: ${noteErr}`);
      }
    }

    this.logger.log(`[SalesChat] Closed deal on conv ${conversationId} for value $${dealValue}`);

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'CONVERSATION_UPDATED',
        conversationId,
        patch: {
          currentFunnelStage: 'Closed Won',
          dealValue: Number(dealValue) || 0,
        },
      }).catch(() => { });
    }

    return { success: true, dealValue: Number(dealValue) || 0, status: 'Closed Won', notes: formattedNote };
  }

  async updateNotes(
    companyId: string,
    conversationId: string,
    notes: string,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);

    const existingSummary = (conversation.engagementSummary as any) || {};
    const updatedSummary = {
      ...existingSummary,
      teammateNotes: notes,
      teammateNotesUpdatedAt: new Date().toISOString(),
    };

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { engagementSummary: updatedSummary },
    });

    return { success: true, notes };
  }

  async storeHumanFollowUp(companyId: string, conversationId: string, message: string) {
    return this.followUpService.storeHumanFollowUp(companyId, conversationId, message);
  }

  async getTags(companyId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { instagramAccount: true },
    });

    if (!conversation || conversation.instagramAccount.companyId !== companyId) {
      throw new NotFoundException('Conversation not found');
    }

    const profile = await this.prisma.instagramUserProfile.findFirst({
      where: {
        instagramAccountId: conversation.instagramAccountId,
        instagramUserId: conversation.participantId,
      },
      select: { tags: true },
    });

    return { tags: Array.isArray(profile?.tags) ? (profile.tags as string[]) : [] };
  }

  async updateTag(
    companyId: string,
    conversationId: string,
    action: 'add' | 'remove',
    tag: string,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);

    const profile = await this.prisma.instagramUserProfile.findFirst({
      where: {
        instagramAccountId: conversation.instagramAccountId,
        instagramUserId: conversation.participantId,
      },
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    const currentTags = Array.isArray(profile.tags) ? (profile.tags as string[]) : [];
    let newTags: string[];

    if (action === 'add') {
      newTags = currentTags.includes(tag) ? currentTags : [...currentTags, tag];
    } else {
      newTags = currentTags.filter((t) => t !== tag);
    }

    await this.prisma.instagramUserProfile.update({
      where: { id: profile.id },
      data: { tags: newTags },
    });

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'CONVERSATION_UPDATED',
        conversationId,
        patch: { tags: newTags },
      }).catch(() => { });
    }

    return {
      success: true,
      tags: newTags,
      message: `Tag ${action === 'add' ? 'added' : 'removed'} successfully`,
    };
  }

  async updateStatus(
    companyId: string,
    conversationId: string,
    status: string,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);

    await Promise.all([
      this.prisma.instagramUserProfile.updateMany({
        where: {
          instagramAccountId: conversation.instagramAccountId,
          instagramUserId: conversation.participantId,
        },
        data: { status },
      }),
      this.prisma.conversation.update({
        where: { id: conversationId },
        data: { currentFunnelStage: status },
      }),
    ]);

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'CONVERSATION_UPDATED',
        conversationId,
        patch: { currentFunnelStage: status, status },
      }).catch(() => { });
    }

    return {
      success: true,
      status,
      message: 'Status updated successfully',
    };
  }

  async toggleAi(
    companyId: string,
    conversationId: string,
    enabled: boolean,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);

    const isAiActive = Boolean(enabled);
    let aiAgentConfig = conversation.aiAgentConfig;
    if (isAiActive && !aiAgentConfig) {
      const salesPromptRec = await this.prisma.salesPrompt.findUnique({
        where: { companyId },
        select: { salesPrompt: true },
      });
      if (salesPromptRec?.salesPrompt) {
        try {
          const parsed = JSON.parse(salesPromptRec.salesPrompt);
          aiAgentConfig = {
            systemPrompt: parsed.salesPrompt,
            masterAssets: parsed.masterAssets,
            objectionPlaybook: parsed.objectionPlaybook,
            exitIntent: parsed.exitIntent,
            vipEscalation: parsed.vipEscalation,
            profileContext: parsed.profileContext,
            contactCapturePolicy: parsed.contactCapturePolicy,
            targetAudienceListId: parsed.targetAudienceListId,
            followUpSequence: parsed.followUpSequence,
            safetyMessageCap: parsed.safetyMessageCap,
          };
        } catch {
          aiAgentConfig = { systemPrompt: salesPromptRec.salesPrompt };
        }
      }
    }

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        isAiActive,
        ...(isAiActive ? { automationPausedUntil: null } : {}),
        ...(isAiActive && aiAgentConfig ? { aiAgentConfig } : {}),
      },
    });

    if (!isAiActive) {
      await this.prisma.pendingFollowUp.updateMany({
        where: { conversationId, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      });
    }

    await this.prisma.instagramUserProfile.updateMany({
      where: {
        instagramAccountId: conversation.instagramAccountId,
        instagramUserId: conversation.participantId,
      },
      data: {
        inSalesChat: isAiActive,
        salesChatActivatedAt: isAiActive ? new Date() : null,
      },
    });

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'CONVERSATION_UPDATED',
        conversationId,
        patch: { isAiActive },
      }).catch(() => { });
    }

    return {
      success: true,
      message: `AI ${isAiActive ? 'enabled' : 'disabled'} successfully`,
    };
  }

  async runSystemCheck(companyId: string) {
    return this.metaService.runSystemCheck(companyId);
  }

  async getFollowUps(companyId: string, conversationId: string, user?: { id?: string; role?: string }) {
    await this.assertConversationAccess(companyId, conversationId, user);
    return this.followUpService.getFollowUps(companyId, conversationId);
  }

  async cancelFollowUp(companyId: string, followUpId: string, user?: { id?: string; role?: string }) {
    if (user?.role === 'MAINTAINER' && (this.prisma as any).pendingFollowUp?.findUnique) {
      const followUp = await (this.prisma as any).pendingFollowUp.findUnique({
        where: { id: followUpId },
        select: { conversationId: true },
      });
      if (followUp?.conversationId) {
        await this.assertConversationAccess(companyId, followUp.conversationId, user);
      }
    }
    return this.followUpService.cancelFollowUp(companyId, followUpId);
  }

  async sendFollowUpNow(companyId: string, followUpId: string, user?: { id?: string; role?: string }) {
    if (user?.role === 'MAINTAINER' && (this.prisma as any).pendingFollowUp?.findUnique) {
      const followUp = await (this.prisma as any).pendingFollowUp.findUnique({
        where: { id: followUpId },
        select: { conversationId: true },
      });
      if (followUp?.conversationId) {
        await this.assertConversationAccess(companyId, followUp.conversationId, user);
      }
    }
    return this.followUpService.sendFollowUpNow(companyId, followUpId, (cId, convId, msg) =>
      this.sendMessage(cId, convId, msg, undefined, undefined, user),
    );
  }

  async syncMetaConversation(companyId: string, conversationId: string, user?: { id?: string; role?: string }) {
    await this.assertConversationAccess(companyId, conversationId, user);
    return this.metaService.syncMetaConversation(companyId, conversationId);
  }

  async syncAllMetaConversations(companyId: string) {
    return this.metaService.syncAllMetaConversations(companyId);
  }

  async postWhisperNote(
    companyId: string,
    conversationId: string,
    content: string,
    authorName?: string,
    user?: { id?: string; role?: string },
  ) {
    await this.assertConversationAccess(companyId, conversationId, user);
    return this.aiService.postWhisperNote(companyId, conversationId, content, authorName);
  }

  async runSelfReflection(companyId: string, conversationId: string, user?: { id?: string; role?: string }) {
    await this.assertConversationAccess(companyId, conversationId, user);
    return this.aiService.runSelfReflection(companyId, conversationId);
  }

  private async resolveValidAssignee(companyId: string, assignedToUserId?: string | null) {
    if (!assignedToUserId) return null;
    const member = await this.prisma.user.findUnique({
      where: { id: assignedToUserId },
      select: { id: true, name: true, email: true, role: true, companyId: true },
    });
    if (!member || member.companyId !== companyId) {
      throw new NotFoundException('Target teammate not found in this workspace');
    }
    if (member.role === 'VIEWER') {
      throw new BadRequestException('Viewers cannot be assigned to conversations');
    }
    return { id: member.id, name: member.name, email: member.email, role: member.role };
  }

  private async resolveActorLabel(user?: { id?: string; role?: string; name?: string | null; email?: string }) {
    if (user?.name) return user.name;
    if (user?.email) return user.email;
    if (user?.id && (this.prisma as any).user?.findUnique) {
      try {
        const actor = await this.prisma.user.findUnique({
          where: { id: user.id },
          select: { name: true, email: true },
        });
        if (actor?.name || actor?.email) return actor.name || actor.email!;
      } catch {
        // Non-blocking actor lookup
      }
    }
    return user?.role === 'OWNER' ? 'Owner' : user?.role === 'ADMIN' ? 'Admin' : 'Teammate';
  }

  private async createSystemAuditNote(
    companyId: string,
    conversationId: string,
    content: string,
    assignedToUserId?: string | null,
  ) {
    if (!(this.prisma as any).message?.create) return;
    try {
      const created = await (this.prisma as any).message.create({
        data: {
          conversationId,
          direction: 'OUTBOUND',
          messageType: 'INTERNAL_NOTE',
          content,
          sentAt: new Date(),
          engagementData: { isWhisper: true, isSystemAudit: true },
        },
      });
      if (this.redisService && created) {
        this.redisService.publishChatEvent(companyId, {
          type: 'NEW_MESSAGE',
          conversationId,
          assignedToUserId: assignedToUserId ?? null,
          message: created,
        }).catch(() => { });
      }
    } catch {
      // Non-blocking audit note
    }
  }

  async assignConversation(
    companyId: string,
    conversationId: string,
    assignedToUserId?: string | null,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);
    if (user?.role === 'MAINTAINER') {
      if (assignedToUserId && assignedToUserId !== user.id) {
        throw new ForbiddenException('Maintainers can only assign conversations to themselves');
      }
      if (!assignedToUserId && conversation.assignedToUserId && conversation.assignedToUserId !== user.id) {
        throw new ForbiddenException('Maintainers cannot unassign another teammate');
      }
      if (assignedToUserId === user.id && conversation.assignedToUserId && conversation.assignedToUserId !== user.id) {
        throw new ForbiddenException('This conversation is already assigned to another teammate');
      }
    }
    const assignee = await this.resolveValidAssignee(companyId, assignedToUserId);
    const assignedAt = assignee ? new Date() : null;

    const data: any = {
      assignedToUserId: assignee ? assignee.id : null,
      assignedAt,
    };
    if (assignee) {
      data.isAiActive = false;
    }

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data,
    });

    const actorLabel = await this.resolveActorLabel(user);
    const auditText = assignee
      ? `${actorLabel} assigned this chat to ${assignee.name || assignee.email}`
      : `${actorLabel} unassigned this chat`;
    await this.createSystemAuditNote(companyId, conversationId, auditText, assignee ? assignee.id : null);

    if (assignee && assignee.id !== user?.id && (this.prisma as any).notification?.create) {
      const handle = conversation.participantUsername ? `@${conversation.participantUsername}` : 'a lead';
      (this.prisma as any).notification
        .create({
          data: {
            companyId,
            userId: assignee.id,
            type: 'SYSTEM',
            title: 'Conversation Assigned',
            message: `You were assigned to ${handle} in Sales Chat.`,
            metadata: { conversationId, assignedBy: user?.id || null },
            linkUrl: `sales-chat?conversationId=${conversationId}`,
          },
        })
        .catch(() => { });
    }

    const patch: Record<string, any> = {
      assignedToUserId: assignee ? assignee.id : null,
      assignedTo: assignee,
      assignedAt: assignedAt ? assignedAt.toISOString() : null,
      ...(assignee ? { isAiActive: false } : {}),
    };

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'CONVERSATION_UPDATED',
        conversationId,
        assignedToUserId: assignee ? assignee.id : null,
        patch,
      }).catch(() => { });
    }

    if (this.webhooksService) {
      this.webhooksService.dispatch(companyId, 'conversation.assigned', {
        conversationId,
        assignedToUserId: assignee ? assignee.id : null,
        assignedTo: assignee,
        assignedByUserId: user?.id || null,
      });
    }

    return {
      success: true,
      conversationId,
      assignedToUserId: assignee ? assignee.id : null,
      assignedTo: assignee,
      assignedAt,
      ...(assignee ? { isAiActive: false } : {}),
    };
  }

  async archiveConversation(
    companyId: string,
    conversationId: string,
    archived: boolean,
    user?: { id?: string; role?: string },
  ) {
    const conversation = await this.assertConversationAccess(companyId, conversationId, user);
    const archivedAt = archived ? new Date() : null;

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { archivedAt },
    });

    const actorLabel = await this.resolveActorLabel(user);
    await this.createSystemAuditNote(
      companyId,
      conversationId,
      archived ? `${actorLabel} archived this chat` : `${actorLabel} restored this chat to Open`,
      conversation.assignedToUserId || null,
    );

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'CONVERSATION_UPDATED',
        conversationId,
        assignedToUserId: conversation.assignedToUserId || null,
        patch: { archivedAt: archivedAt ? archivedAt.toISOString() : null },
      }).catch(() => { });
    }

    return { success: true, conversationId, archivedAt };
  }

  async bulkManageConversations(
    companyId: string,
    dto: {
      conversationIds: string[];
      action: 'assign' | 'archive' | 'unarchive';
      assignedToUserId?: string | null;
      assignedToUserIds?: string[];
    },
    user?: { id?: string; role?: string },
  ) {
    const uniqueIds = Array.from(new Set(dto.conversationIds)).slice(0, 100);
    if (uniqueIds.length === 0) {
      throw new BadRequestException('At least one conversationId is required');
    }

    const conversations = await this.prisma.conversation.findMany({
      where: {
        id: { in: uniqueIds },
        instagramAccount: { companyId },
      },
      select: { id: true, assignedToUserId: true },
    });

    if (conversations.length !== uniqueIds.length) {
      throw new NotFoundException('One or more conversations were not found');
    }

    if (user?.role === 'MAINTAINER') {
      const company = await this.prisma.company.findUnique({
        where: { id: companyId },
        select: { restrictMaintainerToAssigned: true },
      });
      if (company?.restrictMaintainerToAssigned) {
        const forbidden = conversations.some(
          (c) => c.assignedToUserId && c.assignedToUserId !== user.id,
        );
        if (forbidden) {
          throw new ForbiddenException('Access denied: One or more conversations are assigned to another teammate');
        }
      }
    }

    const targetIds = Array.isArray(dto.assignedToUserIds)
      ? Array.from(new Set(dto.assignedToUserIds.filter((id) => typeof id === 'string' && id.trim())))
      : [];

    if (user?.role === 'MAINTAINER' && dto.action === 'assign') {
      throw new ForbiddenException('Only owners and admins can bulk assign conversations');
    }

    if (dto.action === 'assign' && targetIds.length > 0) {

      const assignees = await Promise.all(
        targetIds.map((id) => this.resolveValidAssignee(companyId, id)),
      );
      const validAssignees = assignees.filter((a): a is NonNullable<typeof a> => Boolean(a));
      const assignedAt = new Date();

      const buckets = new Map<string, { assignee: NonNullable<(typeof validAssignees)[number]>; ids: string[] }>();
      uniqueIds.forEach((convId, index) => {
        const chosen = validAssignees[index % validAssignees.length];
        const bucket = buckets.get(chosen.id) || { assignee: chosen, ids: [] };
        bucket.ids.push(convId);
        buckets.set(chosen.id, bucket);
      });

      const actorLabel = await this.resolveActorLabel(user);
      let updatedCount = 0;
      for (const bucket of buckets.values()) {
        const res = await this.prisma.conversation.updateMany({
          where: { id: { in: bucket.ids } },
          data: {
            assignedToUserId: bucket.assignee.id,
            assignedAt,
            isAiActive: false,
          },
        });
        updatedCount += res.count;

        if (this.redisService) {
          this.redisService.publishChatEvent(companyId, {
            type: 'BULK_UPDATED',
            conversationIds: bucket.ids,
            action: 'assign',
            assignedToUserId: bucket.assignee.id,
            patch: {
              assignedToUserId: bucket.assignee.id,
              assignedTo: bucket.assignee,
              assignedAt: assignedAt.toISOString(),
              isAiActive: false,
            },
          }).catch(() => { });
        }

        const auditText = `${actorLabel} assigned this chat to ${bucket.assignee.name || bucket.assignee.email}`;
        await Promise.all(
          bucket.ids.map((cid) =>
            this.createSystemAuditNote(companyId, cid, auditText, bucket.assignee.id),
          ),
        );

        if (bucket.assignee.id !== user?.id && (this.prisma as any).notification?.create) {
          const count = bucket.ids.length;
          (this.prisma as any).notification
            .create({
              data: {
                companyId,
                userId: bucket.assignee.id,
                type: 'SYSTEM',
                title: 'Bulk Conversations Assigned',
                message: `${actorLabel} assigned ${count} ${count === 1 ? 'lead' : 'leads'} to you in Sales Chat.`,
                metadata: { conversationIds: bucket.ids, count, assignedBy: user?.id || null },
                linkUrl: 'sales-chat',
              },
            })
            .catch(() => { });
        }

        if (this.webhooksService) {
          this.webhooksService.dispatch(companyId, 'conversation.assigned', {
            conversationIds: bucket.ids,
            assignedToUserId: bucket.assignee.id,
            assignedTo: bucket.assignee,
            assignedByUserId: user?.id || null,
          });
        }
      }

      return {
        success: true,
        updatedCount,
        action: dto.action,
        roundRobinCount: validAssignees.length,
      };
    }

    let assignee: { id: string; name: string | null; email: string; role: string } | null = null;
    const data: Record<string, any> = {};
    const patch: Record<string, any> = {};

    if (dto.action === 'assign') {
      assignee = await this.resolveValidAssignee(companyId, dto.assignedToUserId);
      const assignedAt = assignee ? new Date() : null;
      data.assignedToUserId = assignee ? assignee.id : null;
      data.assignedAt = assignedAt;
      patch.assignedToUserId = data.assignedToUserId;
      patch.assignedTo = assignee;
      patch.assignedAt = assignedAt ? assignedAt.toISOString() : null;
      if (assignee) {
        data.isAiActive = false;
        patch.isAiActive = false;
      }
    } else if (dto.action === 'archive') {
      const archivedAt = new Date();
      data.archivedAt = archivedAt;
      patch.archivedAt = archivedAt.toISOString();
    } else if (dto.action === 'unarchive') {
      data.archivedAt = null;
      patch.archivedAt = null;
    }

    const result = await this.prisma.conversation.updateMany({
      where: { id: { in: uniqueIds } },
      data,
    });

    if (this.redisService) {
      this.redisService.publishChatEvent(companyId, {
        type: 'BULK_UPDATED',
        conversationIds: uniqueIds,
        action: dto.action,
        assignedToUserId: dto.action === 'assign' ? (assignee ? assignee.id : null) : undefined,
        patch,
      }).catch(() => { });
    }

    const actorLabel = await this.resolveActorLabel(user);
    const bulkAuditText =
      dto.action === 'assign'
        ? assignee
          ? `${actorLabel} assigned this chat to ${assignee.name || assignee.email}`
          : `${actorLabel} unassigned this chat`
        : dto.action === 'archive'
          ? `${actorLabel} archived this chat`
          : `${actorLabel} restored this chat to Open`;

    await Promise.all(
      conversations.map((conv) =>
        this.createSystemAuditNote(
          companyId,
          conv.id,
          bulkAuditText,
          dto.action === 'assign' ? (assignee ? assignee.id : null) : (conv.assignedToUserId || null),
        ),
      ),
    );

    if (dto.action === 'assign') {
      if (assignee && assignee.id !== user?.id && (this.prisma as any).notification?.create) {
        const count = result.count || uniqueIds.length;
        (this.prisma as any).notification
          .create({
            data: {
              companyId,
              userId: assignee.id,
              type: 'SYSTEM',
              title: 'Bulk Conversations Assigned',
              message: `${actorLabel} assigned ${count} ${count === 1 ? 'lead' : 'leads'} to you in Sales Chat.`,
              metadata: { conversationIds: uniqueIds, count, assignedBy: user?.id || null },
              linkUrl: 'sales-chat',
            },
          })
          .catch(() => { });
      }
      if (this.webhooksService) {
        this.webhooksService.dispatch(companyId, 'conversation.assigned', {
          conversationIds: uniqueIds,
          assignedToUserId: assignee ? assignee.id : null,
          assignedTo: assignee,
          assignedByUserId: user?.id || null,
        });
      }
    }

    return {
      success: true,
      updatedCount: result.count,
      action: dto.action,
      patch,
    };
  }
}


