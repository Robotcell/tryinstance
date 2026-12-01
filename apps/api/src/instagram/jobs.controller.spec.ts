import { describe, it, expect, vi } from 'vitest';
import { BackgroundJobsController } from './jobs.controller';
import { InstagramService } from './instagram.service';

describe('Dead Letter Queue (DLQ) & User Retry: BackgroundJobsController', () => {
  it('returns failed jobs and detects token expiration (OAuth 190)', async () => {
    const mockFailedJobs = [
      {
        id: 'job_1',
        jobType: 'SEND_DM',
        status: 'FAILED',
        attempts: 3,
        maxAttempts: 3,
        lastError: 'Error validating access token: Session has expired. (OAuth 190)',
        createdAt: new Date(),
        runAfter: new Date(),
        instagramAccountId: 'acc_1',
        payload: { recipientId: 'user_456', message: 'Hey! Here is your discount.' },
      },
      {
        id: 'job_2',
        jobType: 'SEND_DM',
        status: 'FAILED',
        attempts: 3,
        maxAttempts: 3,
        lastError: 'Meta API 500 internal server error',
        createdAt: new Date(),
        runAfter: new Date(),
        instagramAccountId: 'acc_1',
        payload: { recipientId: 'user_789', message: 'Welcome!' },
      },
    ];

    const mockPrisma = {
      instagramAccount: {
        findMany: async () => [{ id: 'acc_1', username: 'my_store', isActive: false }],
      },
      backgroundJob: {
        count: async () => 2,
        findMany: async () => mockFailedJobs,
      },
    };

    const service = new InstagramService(mockPrisma as any, null as any, null as any);
    const controller = new BackgroundJobsController(service);

    const user = { companyId: 'company_123' };
    const result = await controller.getFailedJobs(user, {});

    expect(result.count).toBe(2);
    expect(result.hasTokenExpiredError).toBe(true);
    expect(result.jobs).toHaveLength(2);
    expect(result.jobs[0].isTokenExpired).toBe(true);
    expect(result.jobs[0].accountUsername).toBe('my_store');
    expect(result.jobs[0].recipientId).toBe('user_456');
    expect(result.jobs[1].isTokenExpired).toBe(false);
  });

  it('bulk-retries failed jobs by resetting status to PENDING and attempts to 0', async () => {
    let updateWhere: any = null;
    let updateData: any = null;

    const mockPrisma = {
      instagramAccount: {
        findMany: async () => [{ id: 'acc_1', username: 'my_store', isActive: true }],
      },
      backgroundJob: {
        updateMany: async ({ where, data }: any) => {
          updateWhere = where;
          updateData = data;
          return { count: 5 };
        },
      },
      instagramScheduledPost: {
        updateMany: async () => ({ count: 0 }),
      },
    };

    const service = new InstagramService(mockPrisma as any, null as any, null as any);
    const controller = new BackgroundJobsController(service);

    const user = { companyId: 'company_123' };
    const result = await controller.retryFailedJobs(user, {});

    expect(result.success).toBe(true);
    expect(result.retriedCount).toBe(5);
    expect(updateWhere.status).toBe('FAILED');
    expect(updateWhere.instagramAccountId).toEqual({ in: ['acc_1'] });
    expect(updateData.status).toBe('PENDING');
    expect(updateData.attempts).toBe(0);
    expect(updateData.lastError).toBeNull();
    expect(updateData.lockedAt).toBeNull();
  });

  it('allows retrying specific failed job IDs if provided', async () => {
    let updateWhere: any = null;

    const mockPrisma = {
      instagramAccount: {
        findMany: async () => [{ id: 'acc_1' }],
      },
      backgroundJob: {
        updateMany: async ({ where }: any) => {
          updateWhere = where;
          return { count: 1 };
        },
      },
      instagramScheduledPost: {
        updateMany: async () => ({ count: 0 }),
      },
    };

    const service = new InstagramService(mockPrisma as any, null as any, null as any);
    const controller = new BackgroundJobsController(service);

    const user = { companyId: 'company_123' };
    const result = await controller.retryFailedJobs(user, { jobIds: ['job_1'] });

    expect(result.success).toBe(true);
    expect(result.retriedCount).toBe(1);
    expect(updateWhere.id).toEqual({ in: ['job_1'] });
  });

  it('resolves companyId for company owners who have ownedCompanies instead of companyId', async () => {
    const mockPrisma = {
      instagramAccount: {
        findMany: async () => [{ id: 'acc_owner', username: 'owner_store' }],
      },
      backgroundJob: {
        count: async () => 1,
        findMany: async () => [
          {
            id: 'job_owner_1',
            jobType: 'SEND_DM',
            status: 'FAILED',
            attempts: 3,
            maxAttempts: 3,
            lastError: 'Temporary network failure',
            createdAt: new Date(),
            runAfter: new Date(),
            instagramAccountId: 'acc_owner',
            payload: {},
          },
        ],
        findFirst: async () => null,
      },
    };

    const service = new InstagramService(mockPrisma as any, null as any, null as any);
    const controller = new BackgroundJobsController(service);

    // User is owner: user.companyId is undefined, but ownedCompanies[0].id is set
    const ownerUser = {
      id: 'user_owner',
      companyId: undefined,
      company: null,
      ownedCompanies: [{ id: 'company_owned_456' }],
    };

    const result = await controller.getFailedJobs(ownerUser, {});
    expect(result.count).toBe(1);
    expect(result.jobs[0].id).toBe('job_owner_1');
  });

  it('returns early when company has zero connected Instagram accounts', async () => {
    let countCalled = false;
    const mockPrisma = {
      instagramAccount: {
        findMany: async () => [],
      },
      backgroundJob: {
        count: async () => {
          countCalled = true;
          return 0;
        },
        findMany: async () => [],
      },
    };

    const service = new InstagramService(mockPrisma as any, null as any, null as any);
    const controller = new BackgroundJobsController(service);

    const user = { companyId: 'company_empty' };
    const result = await controller.getFailedJobs(user, {});

    expect(result.count).toBe(0);
    expect(result.hasTokenExpiredError).toBe(false);
    expect(result.jobs).toHaveLength(0);
    expect(countCalled).toBe(false);
  });
});
