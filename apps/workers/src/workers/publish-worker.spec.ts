import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processPublishPostJob } from './publish-worker';
import { instagramApiService, ContainerNotReadyError } from '../services/instagram-api.service';

describe('processPublishPostJob', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns early when scheduledPostId is missing', async () => {
    const spy = vi.spyOn(instagramApiService, 'publishScheduledPost');
    await processPublishPostJob({ id: 'job_1', data: { scheduledPostId: '' } });
    expect(spy).not.toHaveBeenCalled();
  });

  it('publishes scheduled post successfully', async () => {
    vi.spyOn(instagramApiService, 'publishScheduledPost').mockResolvedValue({
      success: true,
      instagramMediaId: 'ig_media_1',
    } as any);

    await expect(
      processPublishPostJob({ id: 'job_1', data: { scheduledPostId: 'post_1', containerId: 'cont_1' } }),
    ).resolves.toBeUndefined();
  });

  it('attaches updatedPayload with containerId when ContainerNotReadyError is thrown', async () => {
    const err = new ContainerNotReadyError('cont_99');
    vi.spyOn(instagramApiService, 'publishScheduledPost').mockRejectedValue(err);

    try {
      await processPublishPostJob({ id: 'job_1', data: { scheduledPostId: 'post_1' } });
      expect.unreachable('should have thrown');
    } catch (caught: any) {
      expect(caught.updatedPayload).toEqual({
        scheduledPostId: 'post_1',
        containerId: 'cont_99',
      });
    }
  });
});
