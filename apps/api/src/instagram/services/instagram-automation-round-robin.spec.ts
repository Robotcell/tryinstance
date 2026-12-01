import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InstagramAutomationRunnerService } from './instagram-automation-runner.service';

describe('InstagramAutomationRunnerService - Round-Robin & Preserve Existing Assignment', () => {
  let service: InstagramAutomationRunnerService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      instagramUserProfile: {
        findUnique: vi.fn().mockResolvedValue({ id: 'prof_1', tags: [] }),
        update: vi.fn().mockResolvedValue({}),
      },
      conversation: {
        findFirst: vi.fn(),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      automation: {
        update: vi.fn(),
      },
    };
    service = new InstagramAutomationRunnerService(
      mockPrisma,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );
  });

  it('preserves existing assignment and does not increment roundRobinCursor when lead is already assigned', async () => {
    mockPrisma.conversation.findFirst.mockResolvedValue(null); // no unassigned conversation

    await service.resolveExecutableActionNodes(
      [
        {
          nodeId: 'n1',
          automationId: 'auto_1',
          type: 'ACTION_SET_VARIABLE',
          config: { assignToUserIds: ['rep_1', 'rep_2'] },
          nextNodeIds: [],
        },
      ],
      ['n1'],
      {
        messageText: 'hi',
        instagramUserId: 'ig_user_1',
        instagramAccountId: 'ig_acc_1',
        variables: {},
      },
    );

    expect(mockPrisma.automation.update).not.toHaveBeenCalled();
    expect(mockPrisma.conversation.updateMany).not.toHaveBeenCalled();
  });

  it('rotates roundRobinCursor and assigns only unassigned conversations', async () => {
    mockPrisma.conversation.findFirst.mockResolvedValue({ id: 'conv_1' });
    mockPrisma.automation.update
      .mockResolvedValueOnce({ roundRobinCursor: 1 })
      .mockResolvedValueOnce({ roundRobinCursor: 2 });

    const node = {
      nodeId: 'n1',
      automationId: 'auto_1',
      type: 'ACTION_SET_VARIABLE',
      config: { assignToUserIds: ['rep_1', 'rep_2'] },
      nextNodeIds: [],
    };
    const ctx = {
      messageText: 'hi',
      instagramUserId: 'ig_user_1',
      instagramAccountId: 'ig_acc_1',
      variables: {},
    };

    await service.resolveExecutableActionNodes([node], ['n1'], ctx);
    await service.resolveExecutableActionNodes([node], ['n1'], ctx);

    expect(mockPrisma.conversation.updateMany).toHaveBeenNthCalledWith(1, {
      where: {
        instagramAccountId: 'ig_acc_1',
        participantId: 'ig_user_1',
        assignedToUserId: null,
      },
      data: expect.objectContaining({ assignedToUserId: 'rep_1', isAiActive: false }),
    });
    expect(mockPrisma.conversation.updateMany).toHaveBeenNthCalledWith(2, {
      where: {
        instagramAccountId: 'ig_acc_1',
        participantId: 'ig_user_1',
        assignedToUserId: null,
      },
      data: expect.objectContaining({ assignedToUserId: 'rep_2', isAiActive: false }),
    });
  });
});
