import { Controller, Get, Post, Put, Body } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { UpdateSalesPromptDto, SimulateSalesPromptDto } from './dto/update-sales-prompt.dto';
import { UpdateProfileScoringPromptDto } from './dto/update-profile-scoring-prompt.dto';

@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Get()
  async getCompany(@CurrentUser() user: any) {
    return this.companyService.getCompany(user.id);
  }

  @Post()
  async createCompany(
    @CurrentUser() user: any,
    @Body() dto: CreateCompanyDto,
  ) {
    return this.companyService.createCompany(user.id, dto);
  }

  @Post('progress')
  @Roles('OWNER', 'ADMIN')
  async saveProgress(
    @CurrentUser() user: any,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.companyService.saveProgress(user.id, dto);
  }

  @Get('prompts')
  async getPrompts(@CurrentUser() user: any) {
    return this.companyService.getPrompts(user.id);
  }

  @Put('prompts')
  @Roles('OWNER', 'ADMIN')
  async updateProfileScoringPrompt(
    @CurrentUser() user: any,
    @Body() dto: UpdateProfileScoringPromptDto,
  ) {
    return this.companyService.updateProfileScoringPrompt(
      user.id,
      dto.profileScoringPrompt,
    );
  }

  @Get('sales-prompt')
  async getSalesPrompt(@CurrentUser() user: any) {
    return this.companyService.getSalesPrompt(user.id);
  }

  @Put('sales-prompt')
  @Roles('OWNER', 'ADMIN')
  async updateSalesPrompt(
    @CurrentUser() user: any,
    @Body() dto: UpdateSalesPromptDto,
  ) {
    return this.companyService.updateSalesPrompt(
      user.id,
      dto,
    );
  }

  @Post('sales-prompt/simulate')
  @Roles('OWNER', 'ADMIN')
  async simulateSalesPrompt(
    @CurrentUser() user: any,
    @Body() dto: SimulateSalesPromptDto,
  ) {
    return this.companyService.simulateSalesPrompt(user.id, dto);
  }
}
