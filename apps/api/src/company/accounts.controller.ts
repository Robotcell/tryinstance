import { Controller, Get, Post, Body } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SwitchAccountDto } from './dto/switch-account.dto';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly companyService: CompanyService) {}

  @Get()
  async getUserAccounts(@CurrentUser() user: any) {
    return this.companyService.getUserAccounts(user.id);
  }

  @Post('switch')
  async switchAccount(
    @CurrentUser() user: any,
    @Body() dto: SwitchAccountDto,
  ) {
    return this.companyService.switchAccount(user.id, dto.companyId);
  }
}
