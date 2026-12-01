import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PublicApiKeyGuard } from '../guards/public-api-key.guard';
import { Public } from '../../common/decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { AnalyticsService } from '../../analytics/analytics.service';

@Controller('v1/analytics')
@Public()
@UseGuards(PublicApiKeyGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })
export class V1AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  private buildTimeRange(daysRaw?: string) {
    const days = Math.min(365, Math.max(1, Number(daysRaw) || 30));
    const end = new Date();
    const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    return {
      period: 'custom' as const,
      start: start.toISOString(),
      end: end.toISOString(),
    };
  }

  @Get('overview')
  async getOverview(@Req() req: any, @Query('days') daysRaw?: string) {
    const data = await this.analyticsService.getOverview(
      req.companyId,
      this.buildTimeRange(daysRaw),
    );
    return {
      status: 'success',
      data,
    };
  }

  @Get('funnel')
  async getFunnel(@Req() req: any, @Query('days') daysRaw?: string) {
    const data = await this.analyticsService.getFunnel(
      req.companyId,
      this.buildTimeRange(daysRaw),
    );
    return {
      status: 'success',
      data,
    };
  }
}
