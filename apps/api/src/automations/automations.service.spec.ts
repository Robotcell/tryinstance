import { describe, it, expect, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { AutomationsService } from './automations.service';

function build(scheduledPost: { id: string } | null) {
  const prisma: any = {
    automation: {
      findFirst: vi.fn().mockResolvedValue({ id: 'auto_1', folder: { instagramAccountId: 'acc_A' } }),
      update: vi.fn().mockResolvedValue({ id: 'auto_1' }),
    },
    instagramScheduledPost: {
      findFirst: vi.fn().mockResolvedValue(scheduledPost),
      update: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({ count: 0 }),
    },
  };
  const service = new AutomationsService(prisma, {} as any);
  return { service, prisma };
}

describe('AutomationsService.updateAutomation scheduledPostId ownership', () => {
  it('links a scheduled post that belongs to the same company and account', async () => {
    const { service, prisma } = build({ id: 'post_1' });
    await service.updateAutomation('co_A', 'auto_1', { scheduledPostId: 'post_1' } as any);
    expect(prisma.instagramScheduledPost.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'post_1', companyId: 'co_A', instagramAccountId: 'acc_A' },
      }),
    );
    expect(prisma.instagramScheduledPost.update).toHaveBeenCalledWith({
      where: { id: 'post_1' },
      data: { automationRuleId: 'auto_1' },
    });
  });

  it('rejects a scheduled post from another company or account without writing anything', async () => {
    const { service, prisma } = build(null);
    await expect(
      service.updateAutomation('co_A', 'auto_1', { scheduledPostId: 'post_of_company_B' } as any),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.instagramScheduledPost.update).not.toHaveBeenCalled();
    expect(prisma.automation.update).not.toHaveBeenCalled();
  });
});
