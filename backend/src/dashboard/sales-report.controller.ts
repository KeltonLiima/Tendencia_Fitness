import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { SalesReportQueryDto } from './dto/sales-report-query.dto';
import { SalesReportService } from './sales-report.service';

@Controller('admin/reports/sales')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class SalesReportController {
  constructor(private readonly salesReport: SalesReportService) {}

  @Get()
  get(@Query() query: SalesReportQueryDto) {
    return this.salesReport.getReport(query);
  }
}
