import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InstagramIcebreakersService } from './services/instagram-icebreakers.service';
import { BadRequestException } from '@nestjs/common';

describe('InstagramIcebreakersService - Meta Messenger Profile Sync', () => {
  let service: InstagramIcebreakersService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      instagramAccount: {
        findFirst: vi.fn(),
        update: vi.fn(),
      },
    };
    service = new InstagramIcebreakersService(mockPrisma);
  });

  it('retrieves configured icebreakers and merges live Meta status', async () => {
    mockPrisma.instagramAccount.findFirst.mockResolvedValue({
      id: 'acc_1',
      companyId: 'comp_1',
      username: 'instabiz',
      facebookPageId: 'page_123',
      instagramUserId: 'ig_123',
      accessToken: 'valid_meta_token',
      icebreakers: [
        { question: 'What is your pricing?', payload: 'PRICING', automationId: 'auto_1' },
      ],
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            ice_breakers: [
              { question: 'What is your pricing?', payload: 'PRICING' },
            ],
          },
        ],
      }),
    });

    const result = await service.getIcebreakers('comp_1', 'acc_1');

    expect(result.account.id).toBe('acc_1');
    expect(result.icebreakers).toHaveLength(1);
    expect(result.icebreakers[0].question).toBe('What is your pricing?');
    expect(result.metaSynced).toBe(true);
    expect(result.liveMetaIcebreakers).toHaveLength(1);
  });

  it('returns configured items safely even if Meta API fails', async () => {
    mockPrisma.instagramAccount.findFirst.mockResolvedValue({
      id: 'acc_1',
      companyId: 'comp_1',
      username: 'instabiz',
      accessToken: 'expired_meta_token',
      icebreakers: [
        { question: 'How does it work?', payload: 'HOW_IT_WORKS' },
      ],
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        error: { message: 'Invalid OAuth 2.0 Access Token' },
      }),
    });

    const result = await service.getIcebreakers('comp_1', 'acc_1');

    expect(result.icebreakers).toHaveLength(1);
    expect(result.metaSynced).toBe(false);
    expect(result.metaError).toContain('Invalid OAuth');
  });

  it('rejects more than 4 icebreakers per Meta strict policy', async () => {
    mockPrisma.instagramAccount.findFirst.mockResolvedValue({
      id: 'acc_1',
      companyId: 'comp_1',
      accessToken: 'token',
    });

    await expect(
      service.updateIcebreakers('comp_1', {
        accountId: 'acc_1',
        icebreakers: [
          { question: 'Q1', payload: 'P1' },
          { question: 'Q2', payload: 'P2' },
          { question: 'Q3', payload: 'P3' },
          { question: 'Q4', payload: 'P4' },
          { question: 'Q5', payload: 'P5' },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects question text exceeding 80 characters per Meta limit', async () => {
    mockPrisma.instagramAccount.findFirst.mockResolvedValue({
      id: 'acc_1',
      companyId: 'comp_1',
      accessToken: 'token',
    });

    const longQuestion = 'A'.repeat(81);
    await expect(
      service.updateIcebreakers('comp_1', {
        accountId: 'acc_1',
        icebreakers: [{ question: longQuestion, payload: 'P1' }],
      }),
    ).rejects.toThrow(/exceeds 80 characters/);
  });

  it('persists validated icebreakers and publishes to Meta', async () => {
    mockPrisma.instagramAccount.findFirst.mockResolvedValue({
      id: 'acc_1',
      companyId: 'comp_1',
      accessToken: 'valid_token',
      facebookPageId: 'page_123',
    });
    mockPrisma.instagramAccount.update.mockResolvedValue({ id: 'acc_1' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ result: 'success' }),
    });

    const result = await service.updateIcebreakers('comp_1', {
      accountId: 'acc_1',
      icebreakers: [
        { question: 'Book a demo', payload: 'BOOK_DEMO', automationId: 'auto_demo' },
        { question: 'Pricing plans', payload: 'PRICING' },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.metaSynced).toBe(true);
    expect(mockPrisma.instagramAccount.update).toHaveBeenCalledWith({
      where: { id: 'acc_1' },
      data: {
        icebreakers: [
          { question: 'Book a demo', payload: 'BOOK_DEMO', automationId: 'auto_demo' },
          { question: 'Pricing plans', payload: 'PRICING', automationId: undefined },
        ],
      },
    });
    expect(global.fetch).toHaveBeenCalled();
  });

  it('clears icebreakers from database and removes from Meta profile', async () => {
    mockPrisma.instagramAccount.findFirst.mockResolvedValue({
      id: 'acc_1',
      companyId: 'comp_1',
      accessToken: 'valid_token',
    });
    mockPrisma.instagramAccount.update.mockResolvedValue({ id: 'acc_1' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ result: 'success' }),
    });

    const result = await service.deleteIcebreakers('comp_1', 'acc_1');

    expect(result.success).toBe(true);
    expect(result.metaSynced).toBe(true);
    expect(mockPrisma.instagramAccount.update).toHaveBeenCalledWith({
      where: { id: 'acc_1' },
      data: { icebreakers: null },
    });
  });
});
