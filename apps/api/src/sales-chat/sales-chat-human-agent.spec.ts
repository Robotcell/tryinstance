import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SalesChatService } from './sales-chat.service';
import { BadRequestException } from '@nestjs/common';

describe('SalesChatService - Meta 7-Day Human Agent Tag', () => {
  let service: SalesChatService;
  let mockPrisma: any;
  let mockMetaService: any;
  let mockFollowUpService: any;
  let mockAiService: any;
  let mockQueryService: any;
  let mockRedisService: any;

  const companyId = 'comp_123';
  const conversationId = 'conv_456';
  const participantId = 'user_ig_789';

  beforeEach(() => {
    vi.restoreAllMocks();

    mockPrisma = {
      conversation: {
        findUnique: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
      },
      pendingFollowUp: {
        updateMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
      message: {
        findFirst: vi.fn(),
        create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'msg_created_1', ...data })),
      },
    };

    mockMetaService = {};
    mockFollowUpService = {};
    mockAiService = {};
    mockQueryService = {};
    mockRedisService = {
      publishChatEvent: vi.fn().mockResolvedValue(undefined),
    };

    service = new SalesChatService(
      mockPrisma,
      mockMetaService,
      mockFollowUpService,
      mockAiService,
      mockQueryService,
      mockRedisService,
    );
  });

  it('sends standard DM without HUMAN_AGENT tag if inbound message is within 24 hours', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: conversationId,
      participantId,
      instagramAccountId: 'ig_acc_1',
      instagramAccount: {
        id: 'ig_acc_1',
        companyId,
        accessToken: 'EAAB_test_token',
      },
    });

    // Inbound message 2 hours ago
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    mockPrisma.message.findFirst.mockResolvedValue({
      sentAt: twoHoursAgo,
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ recipient_id: participantId, message_id: 'mid_123' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await service.sendMessage(companyId, conversationId, 'Hello from agent');

    expect(result.success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sentPayload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sentPayload.recipient.id).toBe(participantId);
    expect(sentPayload.messaging_type).toBeUndefined();
    expect(sentPayload.tag).toBeUndefined();
    expect(sentPayload.message.text).toBe('Hello from agent');
  });

  it('automatically attaches HUMAN_AGENT tag if inbound message is between 24 hours and 7 days old', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: conversationId,
      participantId,
      instagramAccountId: 'ig_acc_1',
      instagramAccount: {
        id: 'ig_acc_1',
        companyId,
        accessToken: 'EAAB_test_token',
      },
    });

    // Inbound message 3 days ago (72 hours)
    const threeDaysAgo = new Date(Date.now() - 72 * 60 * 60 * 1000);
    mockPrisma.message.findFirst.mockResolvedValue({
      sentAt: threeDaysAgo,
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ recipient_id: participantId, message_id: 'mid_456' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await service.sendMessage(companyId, conversationId, 'Replying after the weekend!');

    expect(result.success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sentPayload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sentPayload.recipient.id).toBe(participantId);
    expect(sentPayload.messaging_type).toBe('MESSAGE_TAG');
    expect(sentPayload.tag).toBe('HUMAN_AGENT');
    expect(sentPayload.message.text).toBe('Replying after the weekend!');

    // Verify stored message records tag usage
    expect(mockPrisma.message.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          engagementData: expect.objectContaining({
            usedHumanAgentTag: true,
          }),
        }),
      }),
    );
  });

  it('rejects sending if inbound message is older than 7 days (168 hours)', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: conversationId,
      participantId,
      instagramAccountId: 'ig_acc_1',
      instagramAccount: {
        id: 'ig_acc_1',
        companyId,
        accessToken: 'EAAB_test_token',
      },
    });

    // Inbound message 8 days ago (192 hours)
    const eightDaysAgo = new Date(Date.now() - 192 * 60 * 60 * 1000);
    mockPrisma.message.findFirst.mockResolvedValue({
      sentAt: eightDaysAgo,
    });

    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      service.sendMessage(companyId, conversationId, 'Trying to reply too late'),
    ).rejects.toThrow(BadRequestException);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('retries with HUMAN_AGENT tag if standard send unexpectedly returns outside-of-window error', async () => {
    mockPrisma.conversation.findUnique.mockResolvedValue({
      id: conversationId,
      participantId,
      instagramAccountId: 'ig_acc_1',
      instagramAccount: {
        id: 'ig_acc_1',
        companyId,
        accessToken: 'EAAB_test_token',
      },
    });

    // Inbound recorded as 20 hours ago locally, but Meta says window is closed
    const twentyHoursAgo = new Date(Date.now() - 20 * 60 * 60 * 1000);
    mockPrisma.message.findFirst.mockResolvedValue({
      sentAt: twentyHoursAgo,
    });

    const fetchMock = vi
      .fn()
      // First attempt fails with Error Code 10
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          error: {
            message: '(#10) This message is sent outside of allowed window.',
            code: 10,
          },
        }),
      })
      // Second attempt with tag succeeds
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ recipient_id: participantId, message_id: 'mid_retried_789' }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const result = await service.sendMessage(companyId, conversationId, 'Resilient reply');

    expect(result.success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const retryPayload = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(retryPayload.messaging_type).toBe('MESSAGE_TAG');
    expect(retryPayload.tag).toBe('HUMAN_AGENT');
  });
});
