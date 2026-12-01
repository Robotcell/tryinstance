import { describe, it, expect, vi } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsController & AnalyticsService Multi-Tenant Isolation', () => {
  it('throws UnauthorizedException when user has no company', async () => {
    const mockAnalyticsService = {
      getIntentAnalytics: vi.fn(),
      getAllData: vi.fn(),
    };

    const controller = new AnalyticsController(mockAnalyticsService as any);

    await expect(controller.getIntent({ id: 'user_without_company' })).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(
      controller.getAllAnalytics({ id: 'user_without_company' }, { timeRange: { start: '2026-01-01', end: '2026-01-31' } } as any),
    ).rejects.toThrow(UnauthorizedException);

    expect(mockAnalyticsService.getIntentAnalytics).not.toHaveBeenCalled();
    expect(mockAnalyticsService.getAllData).not.toHaveBeenCalled();
  });

  it('passes companyId to service when user has an active company', async () => {
    const mockAnalyticsService = {
      getIntentAnalytics: vi.fn().mockResolvedValue({ intents: [] }),
    };

    const controller = new AnalyticsController(mockAnalyticsService as any);
    const result = await controller.getIntent({ companyId: 'company_abc' });

    expect(mockAnalyticsService.getIntentAnalytics).toHaveBeenCalledWith('company_abc');
    expect(result).toEqual({ intents: [] });
  });

  it('AnalyticsService.getAccountIds returns empty array without querying database if companyId is empty or undefined', async () => {
    const mockPrisma = {
      instagramAccount: {
        findMany: vi.fn(),
      },
    };

    const service = new AnalyticsService(mockPrisma as any);

    // Call private method getAccountIds
    const result = await (service as any).getAccountIds(undefined);
    expect(result).toEqual([]);
    expect(mockPrisma.instagramAccount.findMany).not.toHaveBeenCalled();
  });

  it('AnalyticsService returns real computed metrics without hardcoded mock fallbacks', async () => {
    const mockPrisma = {
      instagramAccount: {
        findMany: vi.fn().mockResolvedValue([{ id: 'acc_1' }]),
      },
      conversation: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      message: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      instagramUserProfile: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      company: {
        findUnique: vi.fn().mockResolvedValue({ customStatuses: ['New', 'Engaged', 'Qualified', 'Closed Won'] }),
      },
    };

    const service = new AnalyticsService(mockPrisma as any);
    const timeRange = { start: '2026-01-01', end: '2026-01-31', period: 'month' as const };

    const conversion = await service.getConversion('comp_123', timeRange);
    expect(conversion.qualifiedToDemo).toBe(0);
    expect(conversion.demoToProposal).toBe(0);
    expect(conversion.proposalToClose).toBe(0);
    expect(conversion.averageSalesCycleLength).toBe(0);

    const engagement = await service.getEngagement('comp_123', timeRange);
    expect(engagement.messagesReceived).toBe(0);
    expect(engagement.averageResponseTime).toBe(0);
    expect(engagement.aiResponseRate).toBe(0);
    expect(engagement.humanTakeoverRate).toBe(0);
  });
});
