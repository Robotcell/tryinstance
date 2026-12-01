import { instagramApiService, ContainerNotReadyError } from '../services/instagram-api.service';

export interface PublishPostJobPayload {
  scheduledPostId: string;
  containerId?: string;
  [key: string]: any;
}

export async function processPublishPostJob(job: { id: string; data: PublishPostJobPayload }): Promise<void> {
  const { scheduledPostId, containerId } = job.data;
  if (!scheduledPostId) {
    console.error(`[PublishWorker] Job ${job.id} missing scheduledPostId`);
    return;
  }

  console.log(`[PublishWorker] Processing publish job for post ${scheduledPostId}${containerId ? ` (Container: ${containerId})` : ''}`);

  try {
    const result = await instagramApiService.publishScheduledPost(scheduledPostId, containerId);

    if (!result.success) {
      console.error(`[PublishWorker] Failed to publish post ${scheduledPostId}: ${result.error}`);
      throw new Error(result.error || 'Failed to publish Instagram post');
    }

    console.log(`[PublishWorker] Successfully published post ${scheduledPostId} (IG Media ID: ${result.instagramMediaId})`);
  } catch (err: any) {
    if (err instanceof ContainerNotReadyError || err?.name === 'ContainerNotReadyError') {
      err.updatedPayload = {
        ...job.data,
        containerId: err.containerId,
      };
    }
    throw err;
  }
}
