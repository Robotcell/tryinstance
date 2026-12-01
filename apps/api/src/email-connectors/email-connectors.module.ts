import { Module } from '@nestjs/common';
import { EmailConnectorsController } from './email-connectors.controller';
import { EmailConnectorsService } from './email-connectors.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [EmailConnectorsController],
  providers: [EmailConnectorsService],
  exports: [EmailConnectorsService],
})
export class EmailConnectorsModule {}
