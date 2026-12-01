import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { WebhooksService, SUPPORTED_WEBHOOK_EVENTS } from './webhooks.service';

describe('WebhooksService', () => {
  let service: WebhooksService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      webhookEndpoint: {
        findMany: vi.fn().mockResolvedValue([]),
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockImplementation(async ({ data }) => ({
          id: 'wh_1',
          ...data,
          createdAt: new Date(),
        })),
        delete: vi.fn().mockResolvedValue({}),
      },
    };
    service = new WebhooksService(mockPrisma);
  });

  it('rejects unsupported event names on createWebhook', async () => {
    await expect(
      service.createWebhook('comp_1', {
        url: 'https://example.com/hook',
        events: ['invalid.event'],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates webhook with whsec_ secret and defaults to all supported events', async () => {
    const res = await service.createWebhook('comp_1', {
      url: ' https://example.com/hook ',
      events: [],
    });
    expect(res.secret).toMatch(/^whsec_[a-f0-9]{40}$/);
    expect(res.url).toBe('https://example.com/hook');
    expect(res.events).toEqual([...SUPPORTED_WEBHOOK_EVENTS]);
  });

  it('throws NotFoundException when deleting another company webhook', async () => {
    mockPrisma.webhookEndpoint.findFirst.mockResolvedValueOnce(null);
    await expect(service.deleteWebhook('comp_other', 'wh_1')).rejects.toThrow(NotFoundException);
  });
});
