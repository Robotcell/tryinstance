import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@instance/db';

export interface GetNotificationsQuery {
  type?: string;
  isRead?: boolean;
  limit?: number;
  userId?: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  private buildScopeWhere(companyId: string, userId?: string) {
    return userId
      ? { companyId, OR: [{ userId: null }, { userId }] }
      : { companyId };
  }

  /**
   * Get notifications and unread count for a company
   */
  async getNotifications(companyId: string, query: GetNotificationsQuery = {}) {
    if (!companyId) {
      return { notifications: [], unreadCount: 0 };
    }

    const scopeWhere = this.buildScopeWhere(companyId, query.userId);
    const where: any = { ...scopeWhere };
    if (query.type) {
      where.type = query.type;
    }
    if (typeof query.isRead === 'boolean') {
      where.isRead = query.isRead;
    }

    const limit = Math.min(Math.max(query.limit || 30, 1), 100);

    const [notifications, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      this.prisma.notification.count({
        where: { ...scopeWhere, isRead: false },
      }),
    ]);

    return { notifications, unreadCount };
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(companyId: string, id: string, userId?: string) {
    if (!companyId || !id) return { success: false, unreadCount: 0 };

    const scopeWhere = this.buildScopeWhere(companyId, userId);
    await this.prisma.notification.updateMany({
      where: { id, ...scopeWhere },
      data: { isRead: true },
    });

    const unreadCount = await this.prisma.notification.count({
      where: { ...scopeWhere, isRead: false },
    });

    return { success: true, unreadCount };
  }

  /**
   * Mark all unread notifications as read
   */
  async markAllAsRead(companyId: string, userId?: string) {
    if (!companyId) return { success: false, unreadCount: 0 };

    const scopeWhere = this.buildScopeWhere(companyId, userId);
    await this.prisma.notification.updateMany({
      where: { ...scopeWhere, isRead: false },
      data: { isRead: true },
    });

    return { success: true, unreadCount: 0 };
  }

  /**
   * Create an ad-hoc notification
   */
  async createNotification(data: {
    companyId: string;
    userId?: string | null;
    type: NotificationType;
    title: string;
    message: string;
    metadata?: any;
    linkUrl?: string;
  }) {
    return this.prisma.notification.create({
      data: {
        companyId: data.companyId,
        userId: data.userId ?? null,
        type: data.type,
        title: data.title,
        message: data.message,
        metadata: data.metadata || {},
        linkUrl: data.linkUrl || null,
      },
    });
  }

  /**
   * Check and trigger celebratory milestones (e.g. 100/1k leads, 5k chats, 5k messages)
   */
  async checkAndTriggerMilestones(companyId: string) {
    // 1. Leads Milestones
    const leadCount = await this.prisma.instagramUserProfile.count({
      where: {
        instagramAccount: { companyId },
      },
    });
    const leadMilestones = [100, 500, 1000, 5000, 10000, 50000];

    for (const threshold of leadMilestones) {
      if (leadCount >= threshold) {
        const milestoneCode = `LEADS_${threshold}`;
        const existing = await this.prisma.notification.findFirst({
          where: {
            companyId,
            type: NotificationType.MILESTONE,
            metadata: { path: ['milestoneCode'], equals: milestoneCode },
          },
        });

        if (!existing) {
          await this.prisma.notification.create({
            data: {
              companyId,
              type: NotificationType.MILESTONE,
              title: `🎉 Milestone Reached: ${threshold.toLocaleString()} Leads!`,
              message: `Congratulations! Your workspace has captured and qualified over ${threshold.toLocaleString()} total leads.`,
              metadata: {
                milestoneCode,
                count: threshold,
                category: 'leads',
                currentCount: leadCount,
              },
              linkUrl: 'crm',
            },
          });
        }
      }
    }

    // 2. Conversation / Chats Milestones
    const chatCount = await this.prisma.conversation.count({
      where: {
        instagramAccount: { companyId },
      },
    });
    const chatMilestones = [100, 500, 1000, 5000, 10000];

    for (const threshold of chatMilestones) {
      if (chatCount >= threshold) {
        const milestoneCode = `CHATS_${threshold}`;
        const existing = await this.prisma.notification.findFirst({
          where: {
            companyId,
            type: NotificationType.MILESTONE,
            metadata: { path: ['milestoneCode'], equals: milestoneCode },
          },
        });

        if (!existing) {
          await this.prisma.notification.create({
            data: {
              companyId,
              type: NotificationType.MILESTONE,
              title: `💬 Milestone Reached: ${threshold.toLocaleString()} Conversations!`,
              message: `Incredible work! You have automated and engaged with over ${threshold.toLocaleString()} DM conversations.`,
              metadata: {
                milestoneCode,
                count: threshold,
                category: 'chats',
                currentCount: chatCount,
              },
              linkUrl: 'sales-chat',
            },
          });
        }
      }
    }

    // 3. Instagram Message Volume Milestones
    const messageCount = await this.prisma.message.count({
      where: {
        conversation: {
          instagramAccount: { companyId },
        },
      },
    });
    const messageMilestones = [500, 1000, 5000, 25000, 100000];

    for (const threshold of messageMilestones) {
      if (messageCount >= threshold) {
        const milestoneCode = `MESSAGES_${threshold}`;
        const existing = await this.prisma.notification.findFirst({
          where: {
            companyId,
            type: NotificationType.MILESTONE,
            metadata: { path: ['milestoneCode'], equals: milestoneCode },
          },
        });

        if (!existing) {
          await this.prisma.notification.create({
            data: {
              companyId,
              type: NotificationType.MILESTONE,
              title: `🚀 Milestone Reached: ${threshold.toLocaleString()} Messages Sent!`,
              message: `You've dispatched over ${threshold.toLocaleString()} automated and sales messages without missing a beat.`,
              metadata: {
                milestoneCode,
                count: threshold,
                category: 'messages',
                currentCount: messageCount,
              },
              linkUrl: 'automation',
            },
          });
        }
      }
    }
  }
}
