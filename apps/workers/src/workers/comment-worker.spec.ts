import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockPrisma = vi.hoisted(() => ({
  instagramAccount: { findUnique: vi.fn() },
  backgroundJob: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
  executionStep: { create: vi.fn().mockResolvedValue({}) },
  automationExecution: { update: vi.fn().mockResolvedValue({}) },
  instagramAccountHealth: { upsert: vi.fn().mockResolvedValue({}) },
}));

vi.mock('@instance/db', () => ({ prisma: mockPrisma }));
vi.mock('../services/dm-rate-limiter', async (importOriginal) => {
  const actual: any = await importOriginal();
  return {
    ...actual,
    checkCommentRateLimit: vi.fn().mockResolvedValue({ allowed: true }),
  };
});

import { processReplyCommentJob } from './comment-worker';
import { instagramApiService } from '../services/instagram-api.service';
import { checkCommentRateLimit, RateLimitRescheduleError } from '../services/dm-rate-limiter';

describe('processReplyCommentJob', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.instagramAccount.findUnique.mockResolvedValue({
      id: 'acc_1',
      accessToken: 'tok_1',
      isActive: true,
      username: 'acme',
      instagramUserId: 'ig_1',
    });
  });

  it('skips Meta API call when sentCommentId is already checkpointed (idempotency)', async () => {
    const replySpy = vi.spyOn(instagramApiService, 'replyToComment');
    const res = await processReplyCommentJob({
      id: 'job_1',
      data: {
        instagramAccountId: 'acc_1',
        commentId: 'c_1',
        message: 'Thanks!',
        sentCommentId: 'sent_existing_1',
      },
    } as any);

    expect(replySpy).not.toHaveBeenCalled();
    expect(res).toEqual({ success: true, commentId: 'sent_existing_1' });
  });

  it('throws RateLimitRescheduleError when comment rate limit is exceeded', async () => {
    (checkCommentRateLimit as any).mockResolvedValueOnce({
      allowed: false,
      retryAfterSeconds: 30,
      reason: 'comment_bucket_empty',
    });

    await expect(
      processReplyCommentJob({
        id: 'job_2',
        data: { instagramAccountId: 'acc_1', commentId: 'c_2', message: 'Hi' },
      } as any),
    ).rejects.toThrow(RateLimitRescheduleError);
  });

  it('replies, auto-likes, and auto-hides when configured', async () => {
    const replySpy = vi
      .spyOn(instagramApiService, 'replyToComment')
      .mockResolvedValue({ success: true, commentId: 'reply_1' });
    const likeSpy = vi
      .spyOn(instagramApiService, 'likeComment')
      .mockResolvedValue({ success: true });
    const hideSpy = vi
      .spyOn(instagramApiService, 'hideComment')
      .mockResolvedValue({ success: true });

    const res = await processReplyCommentJob({
      id: 'job_3',
      data: {
        instagramAccountId: 'acc_1',
        commentId: 'c_3',
        message: 'Check DM!',
        autoLikeComment: true,
        autoHideComment: true,
      },
    } as any);

    expect(replySpy).toHaveBeenCalledWith('tok_1', 'c_3', 'Check DM!');
    expect(likeSpy).toHaveBeenCalledTimes(1);
    expect(hideSpy).toHaveBeenCalledWith('tok_1', 'c_3');
    expect(res).toEqual({ success: true, commentId: 'reply_1' });
  });
});
