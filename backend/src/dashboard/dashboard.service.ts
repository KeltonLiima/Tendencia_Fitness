import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { toNumber } from '../common/utils/money';

const LOW_STOCK_THRESHOLD = 5;

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      totalProducts,
      activeProducts,
      totalOrders,
      awaitingOrders,
      recentOrders,
      topProducts,
      activeProductsWithStock,
    ] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { active: true } }),
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: 'AWAITING_CONFIRMATION' } }),
      this.prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { _count: { select: { items: true } } },
      }),
      this.prisma.product.findMany({
        orderBy: [{ salesCount: 'desc' }, { createdAt: 'desc' }],
        take: 5,
        include: {
          images: { where: { isMain: true }, take: 1 },
          category: { select: { name: true } },
          variants: { select: { stock: true } },
        },
      }),
      this.prisma.product.findMany({
        where: { active: true },
        include: {
          images: { where: { isMain: true }, take: 1 },
          variants: { select: { stock: true } },
        },
      }),
    ]);

    const lowStock = activeProductsWithStock
      .map((product) => ({
        id: product.id,
        name: product.name,
        imageUrl: product.images[0]?.url ?? null,
        totalStock: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
      }))
      .filter((product) => product.totalStock <= LOW_STOCK_THRESHOLD)
      .sort((a, b) => a.totalStock - b.totalStock);

    return {
      stats: {
        totalProducts,
        activeProducts,
        totalOrders,
        awaitingOrders,
        lowStockCount: lowStock.length,
      },
      lowStockProducts: lowStock.slice(0, 6),
      topProducts: topProducts.map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category.name,
        imageUrl: product.images[0]?.url ?? null,
        salesCount: product.salesCount,
        totalStock: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
        price: toNumber(product.promoPrice ?? product.originalPrice),
        active: product.active,
      })),
      recentOrders: recentOrders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        total: toNumber(order.total),
        status: order.status,
        itemCount: order._count.items,
        createdAt: order.createdAt,
      })),
    };
  }
}
