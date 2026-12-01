import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UnauthorizedException,
} from '@nestjs/common';
import { AiConnectorsService } from './ai-connectors.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import {
  SaveAiConnectorDto,
  TestAiConnectionDto,
  AiPlaygroundRequestDto,
  SaveFallbackStrategyDto,
} from './dto/ai-connectors.dto';
import { AiProviderKey } from '@instance/types';

@Controller('ai-connectors')
export class AiConnectorsController {
  constructor(private readonly aiConnectorsService: AiConnectorsService) {}

  @Get()
  async listConnectors(@CurrentUser() user: any) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.listConnectors(user.companyId);
  }

  @Post()
  @Roles('OWNER', 'ADMIN')
  async saveConnector(
    @CurrentUser() user: any,
    @Body() dto: SaveAiConnectorDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.saveConnector(user.companyId, dto);
  }

  @Delete(':id')
  @Roles('OWNER', 'ADMIN')
  async deleteConnector(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.deleteConnector(user.companyId, id);
  }

  @Post('verify')
  @Roles('OWNER', 'ADMIN')
  async testConnection(
    @CurrentUser() user: any,
    @Body() dto: TestAiConnectionDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.testConnection(user.companyId, dto);
  }

  @Get(':providerKey/models')
  async fetchModels(
    @CurrentUser() user: any,
    @Param('providerKey') providerKey: AiProviderKey,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.fetchModels(user.companyId, providerKey);
  }

  @Post('playground')
  @Roles('OWNER', 'ADMIN')
  async runPlayground(
    @CurrentUser() user: any,
    @Body() dto: AiPlaygroundRequestDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.runPlayground(user.companyId, dto);
  }


  @Get('fallback-strategy')
  async getFallbackStrategy(@CurrentUser() user: any) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.getFallbackStrategy(user.companyId);
  }

  @Post('fallback-strategy')
  @Roles('OWNER', 'ADMIN')
  async saveFallbackStrategy(
    @CurrentUser() user: any,
    @Body() dto: SaveFallbackStrategyDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.saveFallbackStrategy(user.companyId, dto);
  }

  @Get('telemetry')
  async getTelemetry(@CurrentUser() user: any) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.aiConnectorsService.getTelemetry(user.companyId);
  }
}
