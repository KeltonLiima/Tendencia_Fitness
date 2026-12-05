import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { SalesReportController } from './sales-report.controller';
import { SalesReportService } from './sales-report.service';

@Module({
  controllers: [DashboardController, SalesReportController],
  providers: [DashboardService, SalesReportService],
})
export class DashboardModule {}
