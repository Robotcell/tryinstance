import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PublicApiKeyGuard } from '../public-api/guards/public-api-key.guard';
import { Public } from '../common/decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { WebhooksService } from './webhooks.service';
import { CreateWebhookDto } from './dto/create-webhook.dto';

@Controller('v1/webhooks')
@Public()
@UseGuards(PublicApiKeyGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })
export class V1WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Get()
  async listWebhooks(@Req() req: any) {
    const endpoints = await this.webhooksService.listWebhooks(req.companyId);
    return {
      status: 'success',
      data: endpoints,
    };
  }

  @Post()
  async createWebhook(@Req() req: any, @Body() dto: CreateWebhookDto) {
    const created = await this.webhooksService.createWebhook(req.companyId, dto);
    return {
      status: 'success',
      data: created,
    };
  }

  @Post(':id/test')
  async testWebhook(@Req() req: any, @Param('id') id: string) {
    const result = await this.webhooksService.testWebhook(req.companyId, id);
    return {
      status: result.success ? 'success' : 'error',
      data: result,
    };
  }

  @Delete(':id')
  async deleteWebhook(@Req() req: any, @Param('id') id: string) {
    await this.webhooksService.deleteWebhook(req.companyId, id);
    return {
      status: 'success',
      message: 'Webhook endpoint deleted successfully',
    };
  }
}
