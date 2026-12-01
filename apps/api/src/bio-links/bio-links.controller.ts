import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BioLinksService } from './bio-links.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { UploadService } from '../upload/upload.service';
import { UpdateBioSettingsDto } from './dto/update-bio-settings.dto';
import { UpsertSocialButtonsDto } from './dto/upsert-social-buttons.dto';
import { UpsertBioLinksDto } from './dto/upsert-bio-links.dto';
import { UpsertBioProductsDto } from './dto/upsert-bio-products.dto';
import { UpsertBioFaqsDto } from './dto/upsert-bio-faqs.dto';
import { TrackBioEventDto } from './dto/track-event.dto';
import { CaptureBioLeadDto } from './dto/capture-bio-lead.dto';

@Controller('bio-links')
export class BioLinksController {
  constructor(
    private readonly bioLinksService: BioLinksService,
    private readonly uploadService: UploadService,
  ) {}

  @Get('me')
  async getMyBioPage(@CurrentUser() user: any) {
    return this.bioLinksService.getOrCreateBioPage(user.id);
  }

  @Get('check-slug')
  async checkSlug(
    @CurrentUser() user: any,
    @Query('slug') slug: string,
  ) {
    return this.bioLinksService.checkSlugAvailability(user?.id, slug);
  }

  @Put('settings')
  async updateSettings(
    @CurrentUser() user: any,
    @Body() dto: UpdateBioSettingsDto,
  ) {
    return this.bioLinksService.updateSettings(user.id, dto);
  }

  @Put('buttons')
  async syncSocialButtons(
    @CurrentUser() user: any,
    @Body() dto: UpsertSocialButtonsDto,
  ) {
    return this.bioLinksService.syncSocialButtons(user.id, dto.buttons || []);
  }

  @Put('links')
  async syncLinks(
    @CurrentUser() user: any,
    @Body() dto: UpsertBioLinksDto,
  ) {
    return this.bioLinksService.syncLinks(user.id, dto.links || []);
  }

  @Put('products')
  async syncProducts(
    @CurrentUser() user: any,
    @Body() dto: UpsertBioProductsDto,
  ) {
    return this.bioLinksService.syncProducts(user.id, dto.products || []);
  }

  @Put('faqs')
  async syncFaqs(
    @CurrentUser() user: any,
    @Body() dto: UpsertBioFaqsDto,
  ) {
    return this.bioLinksService.syncFaqs(user.id, dto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAsset(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.uploadService.uploadFile(
      file,
      'bio-links',
      undefined,
      user?.id,
    );
  }

  @Get('analytics')
  async getAnalytics(
    @CurrentUser() user: any,
    @Query('timeRange') timeRange?: string,
  ) {
    return this.bioLinksService.getAnalytics(user.id, timeRange || '30d');
  }

  @Public()
  @Get('public/:slug')
  async getPublicPage(@Param('slug') slug: string) {
    const page = await this.bioLinksService.getPublicBioPage(slug);
    if (!page) {
      throw new NotFoundException('Bio link page not found');
    }
    return page;
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post('track')
  async trackEvent(@Body() dto: TrackBioEventDto) {
    return this.bioLinksService.trackEvent(dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('lead')
  async captureLead(@Body() dto: CaptureBioLeadDto) {
    return this.bioLinksService.captureLead(dto);
  }

  @Get(':id/leads')
  async getBioPageLeads(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    let companyId = user?.companyId || user?.company?.id || user?.ownedCompanies?.[0]?.id;
    if (!companyId && user?.id) {
      const company = await this.bioLinksService.getCompanyForUser(user.id);
      companyId = company.id;
    }
    if (!companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.bioLinksService.getBioPageLeads(companyId, id);
  }
}
