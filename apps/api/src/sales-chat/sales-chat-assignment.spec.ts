import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { SalesChatService } from './sales-chat.service';
import { SalesChatQueryService } from './services/sales-chat-query.service';

describe('SalesChat Assignment, Archive, Bulk & Strict Mode', () => {
  let service: SalesChatService;
  let queryService: SalesChatQueryService;
  let mockPrisma: any;
  let mockRedis: any;

  beforeEach(() => {
    mockPrisma = {
      conversation: {
        findUnique: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
        count: vi.fn(),
      },
      automationExecution: {
        findMany: vi.fn(),
      },
      user: {
        findUnique: vi.fn(),
      },
      company: {
        findUnique: vi.fn(),
      },
      instagramAccount: {
        findMany: vi.fn(),
      },
      instagramUserProfile: {
        findMany: vi.fn(),
      },
      contactCapture: {
        findMany: vi.fn(),
      },
      message: {
        create: vi.fn().mockResolvedValue({ id: 'msg_audit_1' }),
        groupBy: vi.fn(),
      },
    };
    mockRedis = {
      publishChatEvent: vi.fn().mockResolvedValue(undefined),
      subscribeToChatEvents: vi.fn(),
    };
    queryService = new SalesChatQueryService(mockPrisma as any);
    service = new SalesChatService(
      mockPrisma as any,
      {} as any,
      {} as any,
      {} as any,
      queryService,
      mockRedis as any,
    );
  });

  it('assigns a conversation to a MAINTAINER, pauses AI, and emits CONVERSATION_UPDATED', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: 'conv_1',
      assignedToUserId: null,
      instagramAccount: { companyId: 'comp_1', company: { restrictMaintainerToAssigned: false } },
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'rep_1',
      name: 'Ali',
      email: 'ali@example.com',
      role: 'MAINTAINER',
      companyId: 'comp_1',
    });
    mockPrisma.conversation.update.mockResolvedValue({ id: 'conv_1' });

    const res = await service.assignConversation('comp_1', 'conv_1', 'rep_1', { id: 'admin_1', role: 'ADMIN' });

    expect(res.success).toBe(true);
    expect(res.assignedToUserId).toBe('rep_1');
    expect(res.isAiActive).toBe(false);
    expect(mockPrisma.conversation.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'conv_1' },
        data: expect.objectContaining({ assignedToUserId: 'rep_1', isAiActive: false }),
      }),
    );
    expect(mockRedis.publishChatEvent).toHaveBeenCalledWith(
      'comp_1',
      expect.objectContaining({ type: 'CONVERSATION_UPDATED', conversationId: 'conv_1', assignedToUserId: 'rep_1' }),
    );
  });

  it('rejects assigning a conversation to a VIEWER', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: 'conv_1',
      assignedToUserId: null,
      instagramAccount: { companyId: 'comp_1', company: { restrictMaintainerToAssigned: false } },
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'viewer_1',
      name: 'ReadOnly',
      email: 'v@example.com',
      role: 'VIEWER',
      companyId: 'comp_1',
    });

    await expect(
      service.assignConversation('comp_1', 'conv_1', 'viewer_1', { id: 'admin_1', role: 'ADMIN' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks MAINTAINER from accessing or mutating another rep chat when Strict Mode is ON', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: 'conv_1',
      assignedToUserId: 'rep_2',
      instagramAccount: { companyId: 'comp_1', company: { restrictMaintainerToAssigned: true } },
    });

    await expect(
      service.sendMessage('comp_1', 'conv_1', 'Hello', undefined, undefined, { id: 'rep_1', role: 'MAINTAINER' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('bulk archives conversations and emits BULK_UPDATED', async () => {
    mockPrisma.conversation.findMany.mockResolvedValue([
      { id: 'c1', assignedToUserId: 'rep_1' },
      { id: 'c2', assignedToUserId: null },
    ]);
    mockPrisma.company.findUnique.mockResolvedValue({ restrictMaintainerToAssigned: true });
    mockPrisma.conversation.updateMany.mockResolvedValue({ count: 2 });

    const res = await service.bulkManageConversations(
      'comp_1',
      { conversationIds: ['c1', 'c2'], action: 'archive' },
      { id: 'rep_1', role: 'MAINTAINER' },
    );

    expect(res.success).toBe(true);
    expect(res.updatedCount).toBe(2);
    expect(mockRedis.publishChatEvent).toHaveBeenCalledWith(
      'comp_1',
      expect.objectContaining({ type: 'BULK_UPDATED', conversationIds: ['c1', 'c2'], action: 'archive' }),
    );
  });

  it('applies Strict Mode, archived=false, and assignee=me filters in SalesChatQueryService', async () => {
    mockPrisma.instagramAccount.findMany.mockResolvedValue([{ id: 'ig_1', username: 'brand', profilePictureUrl: null }]);
    mockPrisma.company.findUnique.mockResolvedValue({ restrictMaintainerToAssigned: true });
    mockPrisma.conversation.count.mockResolvedValue(0);
    mockPrisma.conversation.findMany.mockResolvedValue([]);
    mockPrisma.instagramUserProfile.findMany.mockResolvedValue([]);
    mockPrisma.contactCapture.findMany.mockResolvedValue([]);
    mockPrisma.automationExecution.findMany.mockResolvedValue([]);

    await queryService.getConversations('comp_1', {
      assignee: 'me',
      archived: 'false',
      currentUser: { id: 'rep_1', role: 'MAINTAINER' },
    });

    expect(mockPrisma.conversation.count).toHaveBeenCalledWith({
      where: {
        AND: expect.arrayContaining([
          { instagramAccountId: { in: ['ig_1'] } },
          { OR: [{ assignedToUserId: 'rep_1' }, { assignedToUserId: null }] },
          { archivedAt: null },
          { assignedToUserId: 'rep_1' },
        ]),
      },
    });
  });

  it('filters SSE events for MAINTAINER in Strict Mode via shouldDeliverChatEventToUser', async () => {
    mockPrisma.company.findUnique.mockResolvedValue({ restrictMaintainerToAssigned: true });

    const otherRepEvent = { type: 'NEW_MESSAGE', assignedToUserId: 'rep_2' };
    const myEvent = { type: 'NEW_MESSAGE', assignedToUserId: 'rep_1' };
    const unassignedEvent = { type: 'NEW_MESSAGE', assignedToUserId: null };

    expect(await service.shouldDeliverChatEventToUser('comp_1', { id: 'rep_1', role: 'MAINTAINER' }, otherRepEvent)).toBe(false);
    expect(await service.shouldDeliverChatEventToUser('comp_1', { id: 'rep_1', role: 'MAINTAINER' }, myEvent)).toBe(true);
    expect(await service.shouldDeliverChatEventToUser('comp_1', { id: 'rep_1', role: 'MAINTAINER' }, unassignedEvent)).toBe(true);
    expect(await service.shouldDeliverChatEventToUser('comp_1', { id: 'admin_1', role: 'ADMIN' }, otherRepEvent)).toBe(true);
  });

  it('distributes bulk assign evenly via Round-Robin for OWNER/ADMIN and blocks MAINTAINER from assigning others', async () => {
    mockPrisma.conversation.findMany.mockResolvedValue([
      { id: 'c1', assignedToUserId: null },
      { id: 'c2', assignedToUserId: null },
      { id: 'c3', assignedToUserId: null },
    ]);
    mockPrisma.user.findUnique
      .mockResolvedValueOnce({ id: 'rep_1', name: 'Rep 1', email: 'r1@test.com', role: 'MAINTAINER', companyId: 'comp_1' })
      .mockResolvedValueOnce({ id: 'rep_2', name: 'Rep 2', email: 'r2@test.com', role: 'MAINTAINER', companyId: 'comp_1' });
    mockPrisma.conversation.updateMany
      .mockResolvedValueOnce({ count: 2 })
      .mockResolvedValueOnce({ count: 1 });

    const res = await service.bulkManageConversations(
      'comp_1',
      { conversationIds: ['c1', 'c2', 'c3'], action: 'assign', assignedToUserIds: ['rep_1', 'rep_2'] },
      { id: 'admin_1', role: 'ADMIN' },
    );

    expect(res.success).toBe(true);
    expect(res.updatedCount).toBe(3);
    expect(res.roundRobinCount).toBe(2);
    expect(mockPrisma.conversation.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: ['c1', 'c3'] } }, data: expect.objectContaining({ assignedToUserId: 'rep_1' }) }),
    );
    expect(mockPrisma.conversation.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: ['c2'] } }, data: expect.objectContaining({ assignedToUserId: 'rep_2' }) }),
    );

    mockPrisma.conversation.findMany.mockResolvedValueOnce([
      { id: 'c1', assignedToUserId: null },
      { id: 'c2', assignedToUserId: null },
    ]);
    mockPrisma.company.findUnique.mockResolvedValueOnce({ restrictMaintainerToAssigned: false });

    await expect(
      service.bulkManageConversations(
        'comp_1',
        { conversationIds: ['c1', 'c2'], action: 'assign', assignedToUserIds: ['rep_1', 'rep_2'] },
        { id: 'rep_1', role: 'MAINTAINER' },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('creates an internal system audit note on assign and archive', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: 'conv_1',
      participantUsername: 'lead_1',
      assignedToUserId: null,
      instagramAccount: { companyId: 'comp_1', company: { restrictMaintainerToAssigned: false } },
    });
    mockPrisma.user.findUnique
      .mockResolvedValueOnce({ id: 'rep_1', name: 'Sara', email: 'sara@test.com', role: 'MAINTAINER', companyId: 'comp_1' })
      .mockResolvedValueOnce({ name: 'Admin', email: 'admin@test.com' });
    mockPrisma.conversation.update.mockResolvedValue({ id: 'conv_1' });

    await service.assignConversation('comp_1', 'conv_1', 'rep_1', { id: 'admin_1', role: 'ADMIN' });

    expect(mockPrisma.message.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        conversationId: 'conv_1',
        messageType: 'INTERNAL_NOTE',
        content: 'Admin assigned this chat to Sara',
        engagementData: { isWhisper: true, isSystemAudit: true },
      }),
    });

    mockPrisma.user.findUnique.mockResolvedValueOnce({ name: 'Admin', email: 'admin@test.com' });
    await service.archiveConversation('comp_1', 'conv_1', true, { id: 'admin_1', role: 'ADMIN' });

    expect(mockPrisma.message.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        conversationId: 'conv_1',
        messageType: 'INTERNAL_NOTE',
        content: 'Admin archived this chat',
        engagementData: { isWhisper: true, isSystemAudit: true },
      }),
    });
  });
});
