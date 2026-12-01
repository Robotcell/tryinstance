import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { dbJobPoller, DbJobPoller, REALTIME_JOB_TYPES, MEDIA_JOB_TYPES } from './db-job-poller';
import { prisma } from '@instance/db';

vi.mock('@instance/db', () => ({
  prisma: {
    backgroundJob: {
      findMany: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
    },
  },
}));

describe('DbJobPoller (Dual Pipeline)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    dbJobPoller.stop();
    vi.useRealTimers();
  });

  it('correctly categorizes real-time messaging versus media/background job types', () => {
    expect(REALTIME_JOB_TYPES).toContain('SEND_DM');
    expect(REALTIME_JOB_TYPES).toContain('REPLY_COMMENT');
    expect(REALTIME_JOB_TYPES).not.toContain('PUBLISH_INSTAGRAM_POST');
    expect(REALTIME_JOB_TYPES).not.toContain('FETCH_PROFILE');

    expect(MEDIA_JOB_TYPES).toContain('PUBLISH_INSTAGRAM_POST');
    expect(MEDIA_JOB_TYPES).toContain('FETCH_PROFILE');
    expect(MEDIA_JOB_TYPES).not.toContain('SEND_DM');
    expect(MEDIA_JOB_TYPES).not.toContain('REPLY_COMMENT');
  });

  it('starts dual pipeline timers with custom intervals and stops cleanly', () => {
    const poller = new DbJobPoller();
    poller.start({
      realtimeIntervalMs: 250,
      mediaIntervalMs: 1500,
      realtimeBatchSize: 30,
      mediaBatchSize: 10,
    });

    expect((poller as any).isRunning).toBe(true);
    expect((poller as any).realtimeIntervalMs).toBe(250);
    expect((poller as any).mediaIntervalMs).toBe(1500);
    expect((poller as any).realtimeBatchSize).toBe(30);
    expect((poller as any).mediaBatchSize).toBe(10);

    poller.stop();
    expect((poller as any).isRunning).toBe(false);
  });

  it('queries only real-time job types in pollRealtimeQueue', async () => {
    const poller = new DbJobPoller();
    vi.mocked(prisma.backgroundJob.findMany).mockResolvedValueOnce([]);

    await (poller as any).pollRealtimeQueue();

    expect(prisma.backgroundJob.findMany).toHaveBeenCalledTimes(1);
    const callArgs = vi.mocked(prisma.backgroundJob.findMany).mock.calls[0][0];
    expect(callArgs?.where?.jobType).toEqual({ in: REALTIME_JOB_TYPES });
  });

  it('queries only non-real-time job types in pollMediaQueue', async () => {
    const poller = new DbJobPoller();
    vi.mocked(prisma.backgroundJob.findMany).mockResolvedValueOnce([]);

    await (poller as any).pollMediaQueue();

    expect(prisma.backgroundJob.findMany).toHaveBeenCalledTimes(1);
    const callArgs = vi.mocked(prisma.backgroundJob.findMany).mock.calls[0][0];
    expect(callArgs?.where?.jobType).toEqual({ notIn: REALTIME_JOB_TYPES });
  });
});

