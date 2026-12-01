import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { CrmModule } from '../crm/crm.module';
import { AutomationsModule } from '../automations/automations.module';
import { SalesChatModule } from '../sales-chat/sales-chat.module';
import { InstagramModule } from '../instagram/instagram.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { BioLinksModule } from '../bio-links/bio-links.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { ApiKeysService } from './services/api-keys.service';
import { PublicApiKeyGuard } from './guards/public-api-key.guard';
import { ApiKeysInternalController } from './controllers/api-keys-internal.controller';
import { V1WorkspaceController } from './controllers/v1-workspace.controller';
import { V1ContactsController } from './controllers/v1-contacts.controller';
import { V1AutomationsController } from './controllers/v1-automations.controller';
import { V1MessagesController } from './controllers/v1-messages.controller';
import { V1PostsController } from './controllers/v1-posts.controller';
import { V1AudienceController } from './controllers/v1-audience.controller';
import { V1ConversationsController } from './controllers/v1-conversations.controller';
import { V1BioLinksController } from './controllers/v1-bio-links.controller';
import { V1AnalyticsController } from './controllers/v1-analytics.controller';
import { V1InstagramController } from './controllers/v1-instagram.controller';
import { V1WebhooksController } from '../webhooks/v1-webhooks.controller';

@Module({
  imports: [
    PrismaModule,
    CrmModule,
    AutomationsModule,
    SalesChatModule,
    InstagramModule,
    WebhooksModule,
    BioLinksModule,
    AnalyticsModule,
  ],
  controllers: [
    ApiKeysInternalController,
    V1WorkspaceController,
    V1ContactsController,
    V1AutomationsController,
    V1MessagesController,
    V1PostsController,
    V1AudienceController,
    V1ConversationsController,
    V1BioLinksController,
    V1AnalyticsController,
    V1InstagramController,
    V1WebhooksController,
  ],
  providers: [
    ApiKeysService,
    PublicApiKeyGuard,
  ],
  exports: [
    ApiKeysService,
    PublicApiKeyGuard,
  ],
})
export class PublicApiModule {}
