import { describe, it, expect, vi } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns ok status when database is connected', async () => {
    const mockPrisma = {
      user: {
        findFirst: vi.fn().mockResolvedValue({ id: 'user_1' }),
      },
    };
    const controller = new HealthController(mockPrisma as any);
    const mockRes = {
      status: vi.fn(),
    } as any;

    const result = await controller.check(mockRes);

    expect(result.status).toBe('ok');
    expect(result.database).toBe('connected');
    expect(result.service).toBe('@instance/api');
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('returns error status and 503 when database fails', async () => {
    const mockPrisma = {
      user: {
        findFirst: vi.fn().mockRejectedValue(new Error('Connection refused')),
      },
    };
    const controller = new HealthController(mockPrisma as any);
    const mockRes = {
      status: vi.fn(),
    } as any;

    const result = await controller.check(mockRes);

    expect(result.status).toBe('error');
    expect(result.database).toBe('error');
    expect(mockRes.status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
  });
});
