import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toNumber } from '../common/utils/money';
import { SalesReportQueryDto } from './dto/sales-report-query.dto';

interface SalesProductRow {
  productId: string | null;
  productName: string;
  quantity: bigint;
  grossAmount: Prisma.Decimal;
  netAmount: Prisma.Decimal;
}

@Injectable()
export class SalesReportService {
  constructor(private readonly prisma: PrismaService) {}

  async getReport(query: SalesReportQueryDto) {
    if (query.startDate > query.endDate) {
      throw new BadRequestException('A data inicial deve ser anterior ou igual à data final.');
    }

    // Date-only filters use the store's local timezone (America/Fortaleza, UTC-03:00).
    const startAt = this.fortalezaDate(query.startDate);
    const endExclusive = this.fortalezaDate(query.endDate, 1);
    const rows = await this.prisma.$queryRaw<SalesProductRow[]>`
      SELECT
        item.product_id AS "productId",
        item.product_name AS "productName",
        SUM(item.quantity)::bigint AS quantity,
        SUM(item.original_price * item.quantity)::numeric AS "grossAmount",
        SUM(item.line_total)::numeric AS "netAmount"
      FROM order_items AS item
      INNER JOIN orders AS sale_order ON sale_order.id = item.order_id
      WHERE sale_order.status::text IN ('CONFIRMED', 'SHIPPED', 'DELIVERED')
        AND sale_order.created_at >= ${startAt}
        AND sale_order.created_at < ${endExclusive}
      GROUP BY item.product_id, item.product_name
      ORDER BY SUM(item.line_total) DESC, item.product_name ASC
    `;

    const grossAmount = rows.reduce(
      (total, row) => total.plus(row.grossAmount),
      new Prisma.Decimal(0),
    );
    const netAmount = rows.reduce(
      (total, row) => total.plus(row.netAmount),
      new Prisma.Decimal(0),
    );
    const quantity = rows.reduce((total, row) => total + Number(row.quantity), 0);

    return {
      startDate: query.startDate,
      endDate: query.endDate,
      totals: {
        quantity,
        grossAmount: toNumber(grossAmount),
        netAmount: toNumber(netAmount),
        revenue: toNumber(netAmount),
      },
      items: rows.map((row) => ({
        productId: row.productId,
        productName: row.productName,
        quantity: Number(row.quantity),
        grossAmount: toNumber(row.grossAmount),
        netAmount: toNumber(row.netAmount),
      })),
    };
  }

  private fortalezaDate(date: string, addDays = 0): Date {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day + addDays, 3));
  }
}
