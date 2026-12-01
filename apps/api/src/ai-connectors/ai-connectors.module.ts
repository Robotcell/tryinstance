import { Global, Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AiConnectorsController } from './ai-connectors.controller';
import { AiConnectorsService } from './ai-connectors.service';

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [AiConnectorsController],
  providers: [AiConnectorsService],
  exports: [AiConnectorsService],
})
export class AiConnectorsModule {}
