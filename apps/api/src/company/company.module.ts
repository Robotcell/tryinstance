import { Module } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { AccountsController } from './accounts.controller';
import { TeamController } from './team.controller';

@Module({
  controllers: [CompanyController, AccountsController, TeamController],
  providers: [CompanyService],
  exports: [CompanyService],
})
export class CompanyModule {}
