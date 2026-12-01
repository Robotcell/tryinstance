import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UnauthorizedException,
} from '@nestjs/common';
import { EmailConnectorsService } from './email-connectors.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import {
  SaveEmailConnectorDto,
  TestEmailConnectionDto,
  SendTestLeadDto,
  BulkExportContactsDto,
} from './dto/email-connectors.dto';

@Controller('email-connectors')
export class EmailConnectorsController {
  constructor(private readonly emailConnectorsService: EmailConnectorsService) {}

  @Get()
  async listConnectors(@CurrentUser() user: any) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.listConnectors(user.companyId);
  }

  @Post()
  @Roles('OWNER', 'ADMIN')
  async saveConnector(
    @CurrentUser() user: any,
    @Body() dto: SaveEmailConnectorDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.saveConnector(user.companyId, dto);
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
    return this.emailConnectorsService.deleteConnector(user.companyId, id);
  }

  @Post('verify')
  @Roles('OWNER', 'ADMIN')
  async testConnection(
    @CurrentUser() user: any,
    @Body() dto: TestEmailConnectionDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.testConnection(user.companyId, dto);
  }

  @Get(':id/lists')
  async getRemoteLists(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.getRemoteLists(user.companyId, id);
  }

  @Post('test-lead')
  @Roles('OWNER', 'ADMIN')
  async sendTestLead(
    @CurrentUser() user: any,
    @Body() dto: SendTestLeadDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.sendTestLead(user.companyId, dto);
  }

  @Get('failed-syncs')
  async getFailedSyncs(@CurrentUser() user: any) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.getFailedSyncs(user.companyId);
  }

  @Post('retry-failed-syncs')
  @Roles('OWNER', 'ADMIN')
  async retryFailedSyncs(@CurrentUser() user: any) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.retryFailedSyncs(user.companyId);
  }

  @Post('bulk-export')
  @Roles('OWNER', 'ADMIN')
  async bulkExport(
    @CurrentUser() user: any,
    @Body() dto: BulkExportContactsDto,
  ) {
    if (!user?.companyId) {
      throw new UnauthorizedException('Company required');
    }
    return this.emailConnectorsService.bulkExportContacts(user.companyId, dto);
  }
}
