import { Module } from '@nestjs/common';
import { InstagramService } from './instagram.service';
import { InstagramPostsService } from './services/instagram-posts.service';
import { InstagramAuthService } from './services/instagram-auth.service';
import { InstagramMediaService } from './services/instagram-media.service';
import { InstagramCommentsService } from './services/instagram-comments.service';
import { InstagramWebhookRouterService } from './services/instagram-webhook-router.service';
import { InstagramAutomationRunnerService } from './services/instagram-automation-runner.service';
import { InstagramAiAgentService } from './services/instagram-ai-agent.service';
import { InstagramIcebreakersService } from './services/instagram-icebreakers.service';
import {
  InstagramController,
  InstagramWebhooksController,
} from './instagram.controller';
import { BackgroundJobsController } from './jobs.controller';
import { EmailConnectorsModule } from '../email-connectors/email-connectors.module';
import { WebhooksModule } from '../webhooks/webhooks.module';

@Module({
  imports: [EmailConnectorsModule, WebhooksModule],
  controllers: [
    InstagramController,
    InstagramWebhooksController,
    BackgroundJobsController,
  ],
  providers: [
    InstagramService,
    InstagramPostsService,
    InstagramAuthService,
    InstagramMediaService,
    InstagramCommentsService,
    InstagramWebhookRouterService,
    InstagramAutomationRunnerService,
    InstagramAiAgentService,
    InstagramIcebreakersService,
  ],
  exports: [InstagramService, InstagramPostsService, InstagramAuthService, InstagramMediaService, InstagramCommentsService, InstagramWebhookRouterService, InstagramAutomationRunnerService, InstagramAiAgentService, InstagramIcebreakersService],
})
export class InstagramModule {}

