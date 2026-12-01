import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InstagramMediaService } from './services/instagram-media.service';

describe('InstagramMediaService - Media Automation Correlation & Audit', () => {
  let service: InstagramMediaService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      instagramAccount: {
        findFirst: vi.fn(),
      },
      automation: {
        findMany: vi.fn(),
      },
      instagramScheduledPost: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    };
    service = new InstagramMediaService(mockPrisma);
  });

  it('enriches fetched media with isAutomated and matching automation details', async () => {
    mockPrisma.instagramAccount.findFirst.mockResolvedValue({
      id: 'acc_123',
      instagramUserId: 'ig_user_123',
      isActive: true,
      accessToken: 'valid_token',
    });

    // Mock global fetch for Meta Graph API
    const mockMediaResponse = {
      data: [
        { id: 'media_1', caption: 'Post with automation', media_type: 'IMAGE' },
        { id: 'media_2', caption: 'Untagged post', media_type: 'VIDEO' },
      ],
      paging: { cursors: { after: 'cursor_abc' } },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockMediaResponse,
    });

    // Mock automation table query
    mockPrisma.automation.findMany.mockResolvedValue([
      {
        id: 'auto_1',
        name: 'Summer Promo Funnel',
        mediaId: 'media_1',
        triggerType: 'COMMENT_POST',
        isActive: true,
      },
    ]);

    const result = await service.getMedia('user_1', 'acc_123', 'post', 25);

    expect(result.data).toHaveLength(2);
    // media_1 should be tagged as automated
    expect(result.data[0].id).toBe('media_1');
    expect(result.data[0].isAutomated).toBe(true);
    expect(result.data[0].automation?.name).toBe('Summer Promo Funnel');

    // media_2 should be untagged
    expect(result.data[1].id).toBe('media_2');
    expect(result.data[1].isAutomated).toBe(false);
    expect(result.data[1].automation).toBeNull();
  });
});
