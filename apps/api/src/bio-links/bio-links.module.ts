import { Module } from '@nestjs/common';
import { BioLinksService } from './bio-links.service';
import { BioLinksController } from './bio-links.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { UploadModule } from '../upload/upload.module';
import { EmailConnectorsModule } from '../email-connectors/email-connectors.module';
import { WebhooksModule } from '../webhooks/webhooks.module';

@Module({
  imports: [PrismaModule, UploadModule, EmailConnectorsModule, WebhooksModule],
  controllers: [BioLinksController],
  providers: [BioLinksService],
  exports: [BioLinksService],
})
export class BioLinksModule {}

