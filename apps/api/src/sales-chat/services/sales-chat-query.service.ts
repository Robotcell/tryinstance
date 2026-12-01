import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface GetConversationsOptions {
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
}

@Injectable()
export class SalesChatQueryService {
  constructor(private readonly prisma: PrismaService) {}

  async getConversations(
    companyId: string,
    options?: GetConversationsOptions,
  ) {
    const page = Math.max(1, options?.page ?? 1);
    const limit = Math.min(50, Math.max(1, options?.limit ?? 15));
    const searchTrimmed = options?.search?.trim();
    const filter = options?.filter || 'all';

    const instagramAccounts = await this.prisma.instagramAccount.findMany({
      where: { companyId },
      select: { id: true, username: true, profilePictureUrl: true },
    });

    if (instagramAccounts.length === 0) {
      return {
        conversations: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
          hasMore: false,
        },
      };
    }

    const igAccountIds = instagramAccounts.map((acc) => acc.id);
    const accountMap = new Map(instagramAccounts.map((a) => [a.id, a]));

    const andConditions: any[] = [
      { instagramAccountId: { in: igAccountIds } },
    ];

    // Strict Mode: Restrict MAINTAINER to assigned + unassigned chats
    if (options?.currentUser?.role === 'MAINTAINER') {
      const company = await this.prisma.company.findUnique({
        where: { id: companyId },
        select: { restrictMaintainerToAssigned: true },
      });
      if (company?.restrictMaintainerToAssigned) {
        andConditions.push({
          OR: [
            { assignedToUserId: options.currentUser.id },
            { assignedToUserId: null },
          ],
        });
      }
    }

    // Archive Filter (default: Open / unarchived)
    if (options?.archived === 'true') {
      andConditions.push({ archivedAt: { not: null } });
    } else {
      andConditions.push({ archivedAt: null });
    }

    // Assignee Filter
    if (options?.assignee && options.assignee !== 'all') {
      if (options.assignee === 'me') {
        if (options.currentUser?.id) {
          andConditions.push({ assignedToUserId: options.currentUser.id });
        }
      } else if (options.assignee === 'unassigned') {
        andConditions.push({ assignedToUserId: null });
      } else {
        andConditions.push({ assignedToUserId: options.assignee });
      }
    }

    // Custody Filter (AI vs. Human)
    if (options?.custody === 'ai') {
      andConditions.push({ isAiActive: true });
    } else if (options?.custody === 'human') {
      andConditions.push({ isAiActive: false });
    }

    // Pipeline Stage Filter
    if (options?.stage && options.stage !== 'all') {
      if (options.stage.toLowerCase().includes('follow-up')) {
        andConditions.push({
          pendingFollowUps: {
            some: { status: 'PENDING' },
          },
        });
      } else {
        const matchingStageProfiles = await this.prisma.instagramUserProfile.findMany({
          where: {
            instagramAccountId: { in: igAccountIds },
            status: { equals: options.stage, mode: 'insensitive' },
          },
          select: { instagramUserId: true },
        });
        const stageUserIds = matchingStageProfiles.map((p) => p.instagramUserId);

        andConditions.push({
          OR: [
            { currentFunnelStage: { equals: options.stage, mode: 'insensitive' } },
            ...(stageUserIds.length > 0 ? [{ participantId: { in: stageUserIds } }] : []),
          ],
        });
      }
    }

    // Tag Filter
    if (options?.tag && options.tag !== 'all') {
      const targetTag = options.tag.trim().toLowerCase();
      const matchingTagProfiles = await this.prisma.instagramUserProfile.findMany({
        where: {
          instagramAccountId: { in: igAccountIds },
        },
        select: { instagramUserId: true, tags: true },
      });
      const matchedUserIds = matchingTagProfiles
        .filter((p) => Array.isArray(p.tags) && (p.tags as string[]).some((t) => typeof t === 'string' && t.trim().toLowerCase() === targetTag))
        .map((p) => p.instagramUserId);
      andConditions.push({ participantId: { in: matchedUserIds } });
    }

    if (searchTrimmed && searchTrimmed.length >= 1) {
      const matchingProfiles = await this.prisma.instagramUserProfile.findMany({
        where: {
          instagramAccountId: { in: igAccountIds },
          OR: [
            { username: { contains: searchTrimmed, mode: 'insensitive' } },
            { fullName: { contains: searchTrimmed, mode: 'insensitive' } },
            { instagramUserId: { contains: searchTrimmed } },
          ],
        },
        select: { instagramUserId: true },
      });
      const matchingUserIds = matchingProfiles.map((p) => p.instagramUserId);

      andConditions.push({
        OR: [
          { participantUsername: { contains: searchTrimmed, mode: 'insensitive' } },
          { participantId: { contains: searchTrimmed } },
          ...(matchingUserIds.length > 0 ? [{ participantId: { in: matchingUserIds } }] : []),
          { messages: { some: { content: { contains: searchTrimmed, mode: 'insensitive' } } } },
        ],
      });
    }

    if (filter === 'qualified') {
      const qualifiedProfiles = await this.prisma.instagramUserProfile.findMany({
        where: {
          instagramAccountId: { in: igAccountIds },
          isQualified: true,
        },
        select: { instagramUserId: true },
      });
      andConditions.push({ participantId: { in: qualifiedProfiles.map((p) => p.instagramUserId) } });
    } else if (filter === 'unqualified') {
      const qualifiedProfiles = await this.prisma.instagramUserProfile.findMany({
        where: {
          instagramAccountId: { in: igAccountIds },
          isQualified: true,
        },
        select: { instagramUserId: true },
      });
      const qualifiedUserIds = qualifiedProfiles.map((p) => p.instagramUserId);
      andConditions.push({ participantId: { notIn: qualifiedUserIds } });
    }

    const where: any = { AND: andConditions };

    const total = await this.prisma.conversation.count({ where });
    const offset = (page - 1) * limit;

    // Sorting order determination
    let orderBy: any[] = [
      { lastMessageAt: 'desc' },
      { updatedAt: 'desc' },
    ];
    if (options?.sortBy === 'oldest') {
      orderBy = [
        { lastMessageAt: 'asc' },
        { updatedAt: 'asc' },
      ];
    }

    // Fetch conversations ordered by determined sorting
    const conversationInclude = {
      assignedTo: {
        select: { id: true, name: true, email: true, role: true },
      },
      messages: {
        orderBy: { sentAt: 'desc' as const },
        take: 1,
      },
      pendingFollowUps: {
        where: { status: 'PENDING' },
        orderBy: { scheduledFor: 'asc' as const },
        take: 3,
      },
    };

    let conversations: any[] = [];
    if (options?.sortBy === 'followup_due') {
      const followUps = await this.prisma.pendingFollowUp.findMany({
        where: {
          status: 'PENDING',
          instagramAccountId: { in: igAccountIds },
          conversation: where,
        },
        orderBy: { scheduledFor: 'asc' },
        select: { conversationId: true },
      });

      const prioritizedIds = Array.from(new Set(followUps.map((f) => f.conversationId)));
      const numPrioritized = prioritizedIds.length;

      if (offset < numPrioritized) {
        const pagePrioritizedIds = prioritizedIds.slice(offset, offset + limit);
        const fetchedPrioritized = await this.prisma.conversation.findMany({
          where: { id: { in: pagePrioritizedIds } },
          include: conversationInclude,
        });
        const map = new Map(fetchedPrioritized.map((c) => [c.id, c]));
        conversations = pagePrioritizedIds.map((id) => map.get(id)).filter(Boolean);

        const remainingLimit = limit - conversations.length;
        if (remainingLimit > 0) {
          const filler = await this.prisma.conversation.findMany({
            where: {
              ...where,
              id: { notIn: prioritizedIds },
            },
            include: conversationInclude,
            orderBy: [{ lastMessageAt: 'desc' }, { updatedAt: 'desc' }],
            take: remainingLimit,
            skip: 0,
          });
          conversations.push(...filler);
        }
      } else {
        const nonPrioritizedOffset = offset - numPrioritized;
        conversations = await this.prisma.conversation.findMany({
          where: {
            ...where,
            id: { notIn: prioritizedIds },
          },
          include: conversationInclude,
          orderBy: [{ lastMessageAt: 'desc' }, { updatedAt: 'desc' }],
          take: limit,
          skip: nonPrioritizedOffset,
        });
      }
    } else {
      conversations = await this.prisma.conversation.findMany({
        where,
        include: conversationInclude,
        orderBy,
        take: limit,
        skip: offset,
      });
    }

    const participantIds = Array.from(new Set(conversations.map((c) => c.participantId)));
    const [profiles, captures, executions] = await Promise.all([
      this.prisma.instagramUserProfile.findMany({
        where: {
          instagramAccountId: { in: igAccountIds },
          instagramUserId: { in: participantIds },
        },
        include: {
          qualificationScoreRecord: true,
        },
      }),
      this.prisma.contactCapture.findMany({
        where: {
          instagramAccountId: { in: igAccountIds },
          instagramUserId: { in: participantIds },
        },
        include: {
          audienceListMembers: {
            include: {
              audienceList: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.automationExecution.findMany({
        where: {
          instagramUserId: { in: participantIds },
          automation: {
            folder: {
              instagramAccountId: { in: igAccountIds },
            },
          },
        },
        orderBy: { startedAt: 'desc' },
        include: {
          automation: {
            select: {
              id: true,
              name: true,
              folder: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const profileMap = new Map<string, (typeof profiles)[number]>();
    for (const p of profiles) {
      profileMap.set(`${p.instagramAccountId}_${p.instagramUserId}`, p);
    }

    const captureMap = new Map<string, (typeof captures)[number]>(
      captures.map((c) => [c.instagramUserId, c]),
    );

    const executionMap = new Map<
      string,
      { automationId: string; automationName: string; folderName?: string | null; folderColor?: string | null }
    >();
    for (const exec of executions) {
      if (!executionMap.has(exec.instagramUserId) && exec.automation) {
        executionMap.set(exec.instagramUserId, {
          automationId: exec.automation.id,
          automationName: exec.automation.name,
          folderName: exec.automation.folder?.name ?? null,
          folderColor: exec.automation.folder?.color ?? null,
        });
      }
    }

    const convIds = conversations.map((c) => c.id);
    const unreadCounts = convIds.length > 0
      ? await this.prisma.message.groupBy({
        by: ['conversationId'],
        where: {
          conversationId: { in: convIds },
          direction: 'INBOUND',
          readAt: null,
        },
        _count: { id: true },
      })
      : [];
    const unreadMap = new Map<string, number>(unreadCounts.map((u) => [u.conversationId, u._count.id]));

    const items = conversations.map((conv) => {
      const profile = profileMap.get(`${conv.instagramAccountId}_${conv.participantId}`);
      const capture = captureMap.get(conv.participantId);
      const originAutomation = executionMap.get(conv.participantId) || null;
      const latestMessage = conv.messages?.[0] || null;
      const account = accountMap.get(conv.instagramAccountId);

      const capturedEmails: string[] = Array.isArray(capture?.emails)
        ? (capture.emails as string[])
        : [];
      const capturedPhones: string[] = Array.isArray(capture?.phoneNumbers)
        ? (capture.phoneNumbers as string[])
        : [];

      const emails = [
        ...(profile?.email ? [profile.email] : []),
        ...capturedEmails,
      ].filter((v, i, a) => a.indexOf(v) === i);

      const phoneNumbers = [
        ...(profile?.phone ? [profile.phone] : []),
        ...capturedPhones,
      ].filter((v, i, a) => a.indexOf(v) === i);

      return {
        id: conv.id,
        conversationId: conv.id,
        participantId: conv.participantId,
        instagramUserId: conv.participantId,
        profileId: profile?.id,
        username: profile?.username || conv.participantUsername || conv.participantId,
        fullName: profile?.fullName || null,
        profilePictureUrl: profile?.profilePictureUrl || null,
        biography: profile?.biography || null,
        website: profile?.website || profile?.externalUrl || null,
        followersCount: profile?.followersCount ?? null,
        accountType: profile?.accountType || (profile?.isBusinessAccount ? 'BUSINESS' : null),
        isVerified: profile?.isVerified ?? false,
        qualificationScore: profile?.qualificationScore ?? 0,
        isQualified: profile?.isQualified ?? false,
        inSalesChat: profile?.inSalesChat ?? true,
        tags: Array.isArray(profile?.tags) ? profile.tags : [],
        status: profile?.status || 'New',
        isAiActive: conv.isAiActive ?? true,
        assignedToUserId: conv.assignedToUserId || null,
        assignedTo: conv.assignedTo || null,
        assignedAt: conv.assignedAt || null,
        archivedAt: conv.archivedAt || null,
        unreadCount: unreadMap.get(conv.id) || 0,
        isUnread: (unreadMap.get(conv.id) || 0) > 0,
        currentFunnelStage: conv.currentFunnelStage || 'INITIAL_CONTACT',
        emails,
        phoneNumbers,
        originAutomation,
        audienceList: (capture as any)?.audienceListMembers?.[0]?.audienceList || null,
        contactCaptureId: capture?.id || null,
        lastMessage: latestMessage,
        lastMessageAt: conv.lastMessageAt || latestMessage?.sentAt || conv.updatedAt,
        updatedAt: conv.updatedAt,
        instagramAccount: account,
        teammateNotes: (conv.engagementSummary as any)?.teammateNotes || '',
        dealValue: (conv.engagementSummary as any)?.dealValue || null,
        aiAgentConfig: conv.aiAgentConfig || null,
        pendingFollowUpsCount: conv.pendingFollowUps?.length || 0,
        nextFollowUpAt: conv.pendingFollowUps?.[0]?.scheduledFor || null,
        qualification: profile ? {
          summary: profile.qualificationSummary,
          factors: (profile.qualificationScoreRecord?.factors as any) || null,
          qualifiedAt: profile.qualifiedAt,
        } : undefined,
      };
    });

    if (options?.sortBy === 'followup_due') {
      items.sort((a, b) => {
        if (a.nextFollowUpAt && b.nextFollowUpAt) {
          return new Date(a.nextFollowUpAt).getTime() - new Date(b.nextFollowUpAt).getTime();
        }
        if (a.nextFollowUpAt) return -1;
        if (b.nextFollowUpAt) return 1;
        return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
      });
    }

    const totalPages = Math.ceil(total / limit);

    return {
      conversations: items,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }
}

