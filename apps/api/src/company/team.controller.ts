import { Body, Controller, Delete, Get, Param, Patch } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('team')
export class TeamController {
  constructor(private readonly companyService: CompanyService) {}

  @Get()
  async getTeamMembers(@CurrentUser() user: any) {
    return this.companyService.getTeamMembers(user.companyId);
  }

  @Get('settings')
  async getTeamSettings(@CurrentUser() user: any) {
    return this.companyService.getTeamSettings(user.companyId);
  }

  @Patch('settings')
  @Roles('OWNER', 'ADMIN')
  async updateTeamSettings(
    @CurrentUser() user: any,
    @Body() body: { restrictMaintainerToAssigned: boolean },
  ) {
    return this.companyService.updateTeamSettings(user, body?.restrictMaintainerToAssigned);
  }

  @Patch(':userId/role')
  @Roles('OWNER', 'ADMIN')
  async updateMemberRole(
    @CurrentUser() user: any,
    @Param('userId') targetUserId: string,
    @Body() body: { role: 'ADMIN' | 'MAINTAINER' | 'VIEWER' },
  ) {
    return this.companyService.updateTeamMemberRole(user, targetUserId, body?.role);
  }

  @Delete(':userId')
  @Roles('OWNER', 'ADMIN')
  async removeMember(
    @CurrentUser() user: any,
    @Param('userId') targetUserId: string,
  ) {
    return this.companyService.removeTeamMember(user, targetUserId);
  }
}
