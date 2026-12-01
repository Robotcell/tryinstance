import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export function getGraphApiBase(token: string): string {
  if (token.startsWith('IGAA') || token.startsWith('IGQ') || token.startsWith('AQ')) {
    return 'https://graph.instagram.com/v21.0';
  }
  return 'https://graph.facebook.com/v21.0';
}

@Injectable()
export class SalesChatMetaService {
  private readonly logger = new Logger(SalesChatMetaService.name);

  constructor(private readonly prisma: PrismaService) {}

  async runSystemCheck(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, name: true, customSalesPrompt: true },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const accounts = await this.prisma.instagramAccount.findMany({
      where: { companyId },
      select: { id: true, username: true, isActive: true },
    });

    const qualifiedLeads = await this.prisma.instagramUserProfile.findMany({
      where: {
        instagramAccount: { companyId },
        isQualified: true,
      },
      select: {
        id: true,
        username: true,
        isQualified: true,
        inSalesChat: true,
        qualificationScore: true,
        instagramUserId: true,
      },
      take: 10,
    });

    const conversations = await this.prisma.conversation.findMany({
      where: {
        instagramAccount: { companyId },
      },
      include: {
        messages: {
          orderBy: { sentAt: 'desc' },
          take: 1,
        },
      },
      take: 10,
      orderBy: { lastMessageAt: 'desc' },
    });

    return {
      status: 'Sales Chat System Check',
      timestamp: new Date().toISOString(),
      checks: {
        company: {
          id: company.id,
          name: company.name,
          status: 'OK',
        },
        salesPrompt: {
          exists: !!company.customSalesPrompt,
          length: company.customSalesPrompt?.length || 0,
          status: company.customSalesPrompt ? 'OK' : 'DEFAULT',
        },
        instagramAccounts: {
          count: accounts.length,
          active: accounts.filter((a) => a.isActive).length,
          accounts,
          status: accounts.length > 0 ? 'OK' : 'NO_ACCOUNTS',
        },
        qualifiedLeads: {
          count: qualifiedLeads.length,
          inSalesChat: qualifiedLeads.filter((l) => l.inSalesChat).length,
          leads: qualifiedLeads,
          status: qualifiedLeads.length > 0 ? 'OK' : 'NO_QUALIFIED_LEADS',
        },
        conversations: {
          count: conversations.length,
          withMessages: conversations.filter((c) => c.messages.length > 0).length,
          recent: conversations.slice(0, 5).map((c) => ({
            id: c.id,
            participantId: c.participantId,
            lastMessageAt: c.lastMessageAt,
            messageCount: c.messages.length,
          })),
          status: conversations.length > 0 ? 'OK' : 'NO_CONVERSATIONS',
        },
      },
    };
  }

  async syncMetaConversation(companyId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { instagramAccount: true },
    });
    if (!conversation || conversation.instagramAccount.companyId !== companyId) {
      throw new NotFoundException('Conversation not found');
    }

    let syncedCount = 0;
    const token = conversation.instagramAccount?.accessToken;
    if (!token) {
      return {
        success: false,
        syncedCount: 0,
        message: 'No Instagram access token available for this account',
      };
    }

    try {
      const apiBase = getGraphApiBase(token);
      const url = `${apiBase}/${conversation.instagramAccount.instagramUserId}/conversations?fields=id,updated_time,participants,messages{id,created_time,from,to,message,attachments{type,payload}}&limit=15&access_token=${encodeURIComponent(token)}`;
      const res = await fetch(url);
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        const errMsg = errBody?.error?.message || res.statusText || `HTTP ${res.status}`;
        this.logger.warn(`Meta Graph API returned ${res.status} for conversation ${conversationId}: ${errMsg}`);
        return {
          success: false,
          syncedCount: 0,
          message: `Meta API returned ${res.status}: ${errMsg}`,
        };
      }

      const data = await res.json();
      const threads = Array.isArray(data?.data) ? data.data : [];
      const matchingThread = threads.find((thread: any) => {
        const participants = Array.isArray(thread.participants?.data) ? thread.participants.data : [];
        return participants.some((p: any) => p.id === conversation.participantId);
      });

      if (matchingThread) {
        const convList = Array.isArray(matchingThread.messages?.data) ? matchingThread.messages.data : [];
        for (const m of convList) {
          const isFromLead = m.from?.id === conversation.participantId;
          const direction = isFromLead ? 'INBOUND' : 'OUTBOUND';
          const attachment = m.attachments?.data?.[0];
          const messageType = attachment?.type === 'share'
            ? 'REEL_SHARE'
            : attachment?.type === 'audio'
              ? 'AUDIO'
              : attachment?.type === 'image'
                ? 'IMAGE'
                : 'TEXT';
          const textContent = m.message || (messageType === 'REEL_SHARE' ? '[Shared Instagram Reel]' : messageType === 'AUDIO' ? '[Voice Note]' : '[Attachment]');

          const existing = await this.prisma.message.findUnique({
            where: { instagramMsgId: m.id },
          });
          if (!existing) {
            try {
              await this.prisma.message.upsert({
                where: { instagramMsgId: m.id },
                create: {
                  conversationId: conversation.id,
                  instagramMsgId: m.id,
                  direction,
                  content: textContent,
                  messageType,
                  sentAt: m.created_time ? new Date(m.created_time) : new Date(),
                  engagementData: attachment?.payload ? attachment.payload : undefined,
                },
                update: {},
              });
              syncedCount++;
            } catch (upsertErr: any) {
              // If webhook inserted it concurrently, ignore duplicate key error
            }
          }
        }
      }
    } catch (err: any) {
      this.logger.warn(`Failed to sync from Graph API: ${err?.message || err}`);
      return {
        success: false,
        syncedCount: 0,
        message: `Failed to sync from Meta: ${err?.message || 'Network error'}`,
      };
    }

    return {
      success: true,
      syncedCount,
      message: syncedCount > 0 ? `Synced ${syncedCount} new messages from Meta` : 'Conversation is already up to date with Meta',
    };
  }

  async syncAllMetaConversations(companyId: string) {
    const instagramAccounts = await this.prisma.instagramAccount.findMany({
      where: { companyId, isActive: true },
    });

    if (instagramAccounts.length === 0) {
      return {
        success: true,
        syncedConversationsCount: 0,
        syncedMessagesCount: 0,
        message: 'No active Instagram accounts connected',
      };
    }

    let totalSyncedConversations = 0;
    let totalSyncedMessages = 0;
    const accountErrors: string[] = [];

    let autoAiForNewLeads = false;
    try {
      const salesPromptRecord = await this.prisma.salesPrompt.findUnique({
        where: { companyId },
        select: { salesPrompt: true },
      });
      if (salesPromptRecord?.salesPrompt) {
        const parsed = typeof salesPromptRecord.salesPrompt === 'string'
          ? JSON.parse(salesPromptRecord.salesPrompt)
          : salesPromptRecord.salesPrompt;
        autoAiForNewLeads = parsed?.autoAiForNewLeads === true;
      }
    } catch {
      autoAiForNewLeads = false;
    }

    for (const account of instagramAccounts) {
      const token = account.accessToken;
      if (!token) continue;

      try {
        const apiBase = getGraphApiBase(token);
        const url = `${apiBase}/${account.instagramUserId}/conversations?fields=id,updated_time,participants,messages{id,created_time,from,to,message,attachments{type,payload}}&limit=25&access_token=${encodeURIComponent(token)}`;
        const res = await fetch(url);
        if (!res.ok) {
          const errBody = await res.json().catch(() => null);
          const errMsg = errBody?.error?.message || res.statusText || `HTTP ${res.status}`;
          this.logger.warn(`Failed to fetch Meta conversations for account ${account.id}: ${errMsg}`);
          accountErrors.push(`Account @${account.username || account.id}: ${errMsg}`);
          continue;
        }

        const data = await res.json();
        const threads = Array.isArray(data?.data) ? data.data : [];

        for (const thread of threads) {
          const participants = Array.isArray(thread.participants?.data) ? thread.participants.data : [];
          const otherParticipant = participants.find(
            (p: any) => p.id !== account.instagramUserId && p.id !== account.webhookUserId,
          );
          if (!otherParticipant?.id) continue;

          let conversation = await this.prisma.conversation.findFirst({
            where: {
              instagramAccountId: account.id,
              participantId: otherParticipant.id,
            },
          });

          const lastMsgTime = thread.updated_time ? new Date(thread.updated_time) : new Date();

          if (!conversation) {
            conversation = await this.prisma.conversation.create({
              data: {
                instagramAccountId: account.id,
                participantId: otherParticipant.id,
                participantUsername: otherParticipant.username || null,
                lastMessageAt: lastMsgTime,
                isAiActive: autoAiForNewLeads,
              },
            });
            totalSyncedConversations++;
          } else {
            await this.prisma.conversation.update({
              where: { id: conversation.id },
              data: {
                lastMessageAt: lastMsgTime,
                participantUsername: conversation.participantUsername || otherParticipant.username || undefined,
              },
            });
          }

          // Ensure profile exists
          await this.prisma.instagramUserProfile.upsert({
            where: {
              instagramAccountId_instagramUserId: {
                instagramAccountId: account.id,
                instagramUserId: otherParticipant.id,
              },
            },
            create: {
              instagramAccountId: account.id,
              instagramUserId: otherParticipant.id,
              username: otherParticipant.username || null,
              status: 'New',
              firstInteractionType: 'DM',
              firstInteractionAt: lastMsgTime,
              lastProfileFetchAt: new Date(),
            },
            update: {
              username: otherParticipant.username || undefined,
            },
          });

          const msgList = Array.isArray(thread.messages?.data) ? thread.messages.data : [];
          for (const m of msgList) {
            const isFromLead = m.from?.id === otherParticipant.id;
            const direction = isFromLead ? 'INBOUND' : 'OUTBOUND';
            const attachment = m.attachments?.data?.[0];
            const messageType = attachment?.type === 'share'
              ? 'REEL_SHARE'
              : attachment?.type === 'audio'
                ? 'AUDIO'
                : attachment?.type === 'image'
                  ? 'IMAGE'
                  : 'TEXT';
            const textContent = m.message || (messageType === 'REEL_SHARE' ? '[Shared Instagram Reel]' : messageType === 'AUDIO' ? '[Voice Note]' : '[Attachment]');

            const existing = await this.prisma.message.findUnique({
              where: { instagramMsgId: m.id },
            });
            if (!existing) {
              try {
                await this.prisma.message.upsert({
                  where: { instagramMsgId: m.id },
                  create: {
                    conversationId: conversation.id,
                    instagramMsgId: m.id,
                    direction,
                    content: textContent,
                    messageType,
                    sentAt: m.created_time ? new Date(m.created_time) : new Date(),
                    engagementData: attachment?.payload ? attachment.payload : undefined,
                  },
                  update: {},
                });
                totalSyncedMessages++;
              } catch (upsertErr: any) {
                // If webhook inserted it concurrently, ignore duplicate key error
              }
            }
          }
        }
      } catch (err: any) {
        this.logger.warn(`Error during bulk Meta sync for account ${account.id}: ${err.message}`);
        accountErrors.push(`Account ${account.id}: ${err.message}`);
      }
    }

    if (accountErrors.length > 0 && totalSyncedConversations === 0 && totalSyncedMessages === 0) {
      return {
        success: false,
        syncedConversationsCount: 0,
        syncedMessagesCount: 0,
        message: `Failed to sync conversations from Meta: ${accountErrors[0]}`,
      };
    }

    return {
      success: true,
      syncedConversationsCount: totalSyncedConversations,
      syncedMessagesCount: totalSyncedMessages,
      message: totalSyncedMessages > 0
        ? `Successfully synced ${totalSyncedConversations} conversations and ${totalSyncedMessages} messages from Instagram.`
        : (accountErrors.length > 0 ? `Synced with warnings: ${accountErrors[0]}` : 'Conversations are already fully up to date with Instagram.'),
    };
  }
}

