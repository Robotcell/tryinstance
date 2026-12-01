import { Module } from '@nestjs/common';
import { SalesChatService } from './sales-chat.service';
import { SalesChatController } from './sales-chat.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { SalesChatMetaService } from './services/sales-chat-meta.service';
import { SalesChatFollowUpService } from './services/sales-chat-follow-up.service';
import { SalesChatAiService } from './services/sales-chat-ai.service';
import { SalesChatQueryService } from './services/sales-chat-query.service';
import { WebhooksModule } from '../webhooks/webhooks.module';

@Module({
  imports: [PrismaModule, WebhooksModule],
  controllers: [SalesChatController],
  providers: [SalesChatService, SalesChatMetaService, SalesChatFollowUpService, SalesChatAiService, SalesChatQueryService],
  exports: [SalesChatService, SalesChatMetaService, SalesChatFollowUpService, SalesChatAiService, SalesChatQueryService],
})
export class SalesChatModule {}
