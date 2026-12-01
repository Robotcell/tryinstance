import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  Req,
  UseGuards,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PublicApiKeyGuard } from '../guards/public-api-key.guard';
import { Public } from '../../common/decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { PrismaService } from '../../prisma/prisma.service';
import { InstagramService } from '../../instagram/instagram.service';
import { WebhooksService } from '../../webhooks/webhooks.service';
import { V1SchedulePostDto, V1QueryPostsDto } from '../dto/v1-posts.dto';

@Controller('v1/posts')
@Public()
@UseGuards(PublicApiKeyGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })
export class V1PostsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly instagramService: InstagramService,
    private readonly webhooksService: WebhooksService,
  ) {}

  private async getTargetInstagramAccount(companyId: string, requestedAccountId?: string) {
    if (requestedAccountId) {
      const account = await this.prisma.instagramAccount.findFirst({
        where: { id: requestedAccountId, companyId },
      });
      if (!account) {
        throw new NotFoundException({
          status: 'error',
          message: 'Specified Instagram account not found for this workspace',
          code: 404,
        });
      }
      return account;
    }

    const defaultAccount = await this.prisma.instagramAccount.findFirst({
      where: { companyId },
      orderBy: { connectedAt: 'asc' },
    });

    if (!defaultAccount) {
      throw new BadRequestException({
        status: 'error',
        message: 'No Instagram account connected to this workspace yet',
        code: 400,
      });
    }

    return defaultAccount;
  }

  @Get()
  async listScheduledPosts(@Req() req: any, @Query() query: V1QueryPostsDto) {
    const account = await this.getTargetInstagramAccount(req.companyId, query.accountId);

    const posts = await this.instagramService.getScheduledPosts(
      req.companyId,
      account.id,
      query.startDate,
      query.endDate,
      query.status && query.status !== 'ALL' ? query.status : undefined,
    );

    return {
      status: 'success',
      data: posts,
    };
  }

  @Post('schedule')
  async schedulePost(@Req() req: any, @Body() dto: V1SchedulePostDto) {
    const account = await this.getTargetInstagramAccount(req.companyId, dto.accountId);

    const scheduledDate = new Date(dto.scheduledAt);
    if (isNaN(scheduledDate.getTime())) {
      throw new BadRequestException({
        status: 'error',
        message: 'Invalid scheduledAt format. Provide a valid ISO-8601 date string',
        code: 400,
      });
    }

    if (scheduledDate.getTime() <= Date.now() + 60 * 1000) {
      throw new BadRequestException({
        status: 'error',
        message: 'scheduledAt must be at least 1 minute in the future',
        code: 400,
      });
    }

    const created = await this.instagramService.createScheduledPost(req.companyId, {
      accountId: account.id,
      mediaUrls: dto.mediaUrls,
      mediaType: dto.mediaType || 'IMAGE',
      caption: dto.caption,
      scheduledAt: dto.scheduledAt,
    });

    return {
      status: 'success',
      data: created,
    };
  }

  @Delete(':id')
  async cancelScheduledPost(@Req() req: any, @Param('id') id: string) {
    await this.instagramService.deleteScheduledPost(req.companyId, id);

    return {
      status: 'success',
      message: 'Scheduled post cancelled successfully',
    };
  }
}
