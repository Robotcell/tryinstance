import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { PublicApiKeyGuard } from '../guards/public-api-key.guard';
import { Public } from '../../common/decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { InstagramService } from '../../instagram/instagram.service';

@Controller('v1/instagram')
@Public()
@UseGuards(PublicApiKeyGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })
export class V1InstagramController {
  constructor(private readonly instagramService: InstagramService) {}

  @Get('media')
  async getMedia(
    @Req() req: any,
    @Query('accountId') accountId?: string,
  ) {
    const data = await this.instagramService.getMedia(req.companyId, accountId);
    return {
      status: 'success',
      data,
    };
  }

  @Get('story-mentions')
  async getStoryMentions(
    @Req() req: any,
    @Query('accountId') accountId?: string,
    @Query('status') status?: string,
  ) {
    const data = await this.instagramService.getStoryMentions(req.companyId, accountId, status);
    return {
      status: 'success',
      data,
    };
  }

  @Get('icebreakers')
  async getIcebreakers(
    @Req() req: any,
    @Query('accountId') accountId?: string,
  ) {
    const data = await this.instagramService.getIcebreakers(req.companyId, accountId);
    return {
      status: 'success',
      data,
    };
  }

  @Post('icebreakers')
  async updateIcebreakers(
    @Req() req: any,
    @Body() body: { accountId?: string; icebreakers: Array<{ question: string; payload: string }> },
  ) {
    if (!Array.isArray(body?.icebreakers)) {
      throw new BadRequestException({
        status: 'error',
        message: 'icebreakers array is required',
        code: 400,
      });
    }
    const data = await this.instagramService.updateIcebreakers(req.companyId, {
      accountId: body.accountId,
      icebreakers: body.icebreakers,
    });
    return {
      status: 'success',
      data,
    };
  }
}
