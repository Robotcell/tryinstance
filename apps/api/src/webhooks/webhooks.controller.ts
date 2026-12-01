import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UnauthorizedException,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { WebhooksService } from './webhooks.service';
import { CreateWebhookDto } from './dto/create-webhook.dto';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  private getCompanyId(user: any): string {
    const companyId = user?.companyId || user?.company?.id || user?.ownedCompanies?.[0]?.id;
    if (!companyId) {
      throw new UnauthorizedException('Company required');
    }
    return companyId;
  }

  @Get()
  @Roles('OWNER', 'ADMIN', 'MAINTAINER')
  async listWebhooks(@CurrentUser() user: any) {
    const companyId = this.getCompanyId(user);
    const endpoints = await this.webhooksService.listWebhooks(companyId);
    return {
      status: 'success',
      data: endpoints,
    };
  }

  @Post()
  @Roles('OWNER', 'ADMIN')
  async createWebhook(@CurrentUser() user: any, @Body() dto: CreateWebhookDto) {
    const companyId = this.getCompanyId(user);
    const created = await this.webhooksService.createWebhook(companyId, dto);
    return {
      status: 'success',
      data: created,
    };
  }

  @Post(':id/test')
  @Roles('OWNER', 'ADMIN')
  async testWebhook(@CurrentUser() user: any, @Param('id') id: string) {
    const companyId = this.getCompanyId(user);
    const result = await this.webhooksService.testWebhook(companyId, id);
    return {
      status: result.success ? 'success' : 'error',
      data: result,
    };
  }

  @Delete(':id')
  @Roles('OWNER', 'ADMIN')
  async deleteWebhook(@CurrentUser() user: any, @Param('id') id: string) {
    const companyId = this.getCompanyId(user);
    await this.webhooksService.deleteWebhook(companyId, id);
    return {
      status: 'success',
      message: 'Webhook endpoint deleted successfully',
    };
  }
}
