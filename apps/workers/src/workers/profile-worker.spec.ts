import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockPrisma = vi.hoisted(() => ({
  instagramAccount: { findUnique: vi.fn() },
  instagramUserProfile: { upsert: vi.fn() },
  conversation: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
  qualificationScore: { upsert: vi.fn().mockResolvedValue({}) },
  instagramAccountHealth: { upsert: vi.fn().mockResolvedValue({}) },
}));

vi.mock('@instance/db', () => ({ prisma: mockPrisma }));

import { processProfileFetchJob } from './profile-worker';
import { instagramApiService } from '../services/instagram-api.service';
import { aiScoringService } from '../services/ai-scoring.service';

describe('processProfileFetchJob', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.instagramAccount.findUnique.mockResolvedValue({
      id: 'acc_1',
      companyId: 'comp_1',
      accessToken: 'tok_1',
      isActive: true,
    });
  });

  it('throws when Instagram account is missing or inactive', async () => {
    mockPrisma.instagramAccount.findUnique.mockResolvedValueOnce(null);
    await expect(
      processProfileFetchJob({
        id: 'job_1',
        data: { instagramAccountId: 'missing', userId: 'u_1' },
      } as any),
    ).rejects.toThrow(/not found or inactive/);
  });

  it('upserts profile, syncs conversation username, and persists AI qualification score', async () => {
    vi.spyOn(instagramApiService, 'fetchUserProfile').mockResolvedValue({
      username: 'alice_dev',
      name: 'Alice',
      followers_count: 1500,
    } as any);
    mockPrisma.instagramUserProfile.upsert.mockResolvedValue({ id: 'prof_1' });
    vi.spyOn(aiScoringService, 'scoreProfile').mockResolvedValue({
      score: 85,
      intentLevel: 'HIGH',
      isQualified: true,
      reasoning: 'Strong fit',
      signals: ['founder'],
    } as any);

    const res = await processProfileFetchJob({
      id: 'job_2',
      data: { instagramAccountId: 'acc_1', userId: 'u_1', interactionType: 'DM' },
    } as any);

    expect(mockPrisma.instagramUserProfile.upsert).toHaveBeenCalledTimes(1);
    expect(mockPrisma.conversation.updateMany).toHaveBeenCalledWith({
      where: { instagramAccountId: 'acc_1', participantId: 'u_1', participantUsername: null },
      data: { participantUsername: 'alice_dev' },
    });
    expect(mockPrisma.qualificationScore.upsert).toHaveBeenCalledTimes(1);
    expect(res.success).toBe(true);
    expect(res.profileId).toBe('prof_1');
  });
});
