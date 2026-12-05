import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AdminOrderQueryDto } from './dto/admin-order-query.dto';
import { toNumber } from '../common/utils/money';
import { AuthUser } from '../common/types/auth-user';
import { StoreSettings } from '../settings/settings.defaults';

const orderInclude = {
  items: { orderBy: { position: 'asc' } },
} satisfies Prisma.OrderInclude;

type OrderWithItems = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  AWAITING_CONFIRMATION: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  CONFIRMED: [OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.CANCELLED],
  SHIPPED: [OrderStatus.DELIVERED],
  DELIVERED: [],
  CANCELLED: [],
};

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settingsService: SettingsService,
  ) {}

  async create(user: AuthUser, dto: CreateOrderDto) {
    if (dto.fulfillmentMethod === 'UBER_MOTO' && !dto.destinationAddress.trim()) {
      throw new BadRequestException('Informe o endereço de destino para entrega por Moto Uber.');
    }
    const customer = await this.prisma.customer.findUnique({ where: { userId: user.id } });
    if (!customer) {
      throw new BadRequestException('Perfil de cliente não encontrado. Faça login novamente.');
    }

    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      quantities.set(item.variantId, (quantities.get(item.variantId) ?? 0) + item.quantity);
    }

    const variants = await this.prisma.productVariant.findMany({
      where: { id: { in: [...quantities.keys()] } },
      include: {
        product: {
          include: { images: { where: { isMain: true }, take: 1 } },
        },
      },
    });
    const variantMap = new Map(variants.map((variant) => [variant.id, variant]));

    const issues: string[] = [];
    let subtotal = new Prisma.Decimal(0);
    let discount = new Prisma.Decimal(0);
    let total = new Prisma.Decimal(0);

    const resolved = [...quantities.entries()].map(([variantId, quantity], index) => {
      const variant = variantMap.get(variantId);
      if (!variant) {
        issues.push('Um dos itens não está mais disponível.');
        return null;
      }
      if (!variant.product.active) {
        issues.push(`O produto "${variant.product.name}" não está mais disponível.`);
        return null;
      }
      if (variant.stock < quantity) {
        issues.push(
          `Estoque insuficiente para "${variant.product.name}" (${variant.size} / ${variant.color}). Disponível: ${variant.stock}.`,
        );
        return null;
      }

      const unitPrice = variant.product.promoPrice ?? variant.product.originalPrice;
      const lineTotal = unitPrice.mul(quantity);
      subtotal = subtotal.add(variant.product.originalPrice.mul(quantity));
      discount = discount.add(variant.product.originalPrice.sub(unitPrice).mul(quantity));
      total = total.add(lineTotal);

      return {
        variant,
        quantity,
        position: index,
        unitPrice,
        originalPrice: variant.product.originalPrice,
        lineTotal,
        imageUrl: variant.product.images[0]?.url ?? null,
      };
    });

    if (issues.length > 0) {
      throw new BadRequestException(issues.join(' '));
    }

    const validItems = resolved.filter(
      (item): item is NonNullable<typeof item> => item !== null,
    );

    const settings = await this.settingsService.getSettings();
    if (!settings.whatsapp) {
      throw new BadRequestException(
        'O WhatsApp da loja ainda não foi configurado. Avise a administração para finalizar seu pedido.',
      );
    }

    const orderNumber = await this.createOrderWithRetry({
      customerId: customer.id,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone,
      paymentMethod: dto.paymentMethod,
      fulfillmentMethod: dto.fulfillmentMethod,
      destinationAddress: dto.destinationAddress.trim(),
      subtotal,
      discount,
      total,
      items: validItems,
    });

    return this.mapOrder(orderNumber, settings);
  }

  async listMine(userId: string) {
    const customer = await this.prisma.customer.findUnique({ where: { userId } });
    if (!customer) {
      throw new BadRequestException('Perfil de cliente não encontrado.');
    }

    const [orders, settings] = await Promise.all([
      this.prisma.order.findMany({
        where: { customerId: customer.id },
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
      }),
      this.settingsService.getSettings(),
    ]);

    return orders.map((order) => this.mapOrder(order, settings));
  }

  async findMine(userId: string, id: string) {
    const customer = await this.prisma.customer.findUnique({ where: { userId } });
    if (!customer) {
      throw new BadRequestException('Perfil de cliente não encontrado.');
    }

    const order = await this.prisma.order.findFirst({
      where: { id, customerId: customer.id },
      include: orderInclude,
    });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    const settings = await this.settingsService.getSettings();
    return this.mapOrder(order, settings);
  }

  async listAdmin(query: AdminOrderQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.OrderWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: 'insensitive' } },
              { customerName: { contains: search, mode: 'insensitive' } },
              { customerEmail: { contains: search, mode: 'insensitive' } },
              { customerPhone: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [orders, total, settings] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
      this.settingsService.getSettings(),
    ]);

    return {
      items: orders.map((order) => this.mapOrder(order, settings)),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findAdmin(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado.');
    }
    const settings = await this.settingsService.getSettings();
    return this.mapOrder(order, settings);
  }

  async updateStatus(id: string, newStatus: OrderStatus) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    if (order.status === newStatus) {
      const settings = await this.settingsService.getSettings();
      return this.mapOrder(order, settings);
    }

    if (!ALLOWED_TRANSITIONS[order.status].includes(newStatus)) {
      throw new BadRequestException('Transição de status não permitida para este pedido.');
    }

    await this.prisma.$transaction(async (tx) => {
      if (newStatus === OrderStatus.CANCELLED) {
        for (const item of order.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          }
          if (
            item.productId &&
            ([OrderStatus.CONFIRMED, OrderStatus.SHIPPED, OrderStatus.DELIVERED] as OrderStatus[]).includes(
              order.status,
            )
          ) {
            await tx.product.updateMany({
              where: { id: item.productId, salesCount: { gte: item.quantity } },
              data: { salesCount: { decrement: item.quantity } },
            });
          }
        }
      }

      if (newStatus === OrderStatus.CONFIRMED) {
        for (const item of order.items) {
          if (item.productId) {
            await tx.product.update({
              where: { id: item.productId },
              data: { salesCount: { increment: item.quantity } },
            });
          }
        }
      }

      await tx.order.update({ where: { id }, data: { status: newStatus } });
    });

    return this.findAdmin(id);
  }

  private async createOrderWithRetry(data: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    paymentMethod: string;
    fulfillmentMethod: string;
    destinationAddress: string;
    subtotal: Prisma.Decimal;
    discount: Prisma.Decimal;
    total: Prisma.Decimal;
    items: Array<{
      variant: {
        id: string;
        size: string;
        color: string;
        product: { id: string; name: string; slug: string };
      };
      quantity: number;
      position: number;
      unitPrice: Prisma.Decimal;
      originalPrice: Prisma.Decimal;
      lineTotal: Prisma.Decimal;
      imageUrl: string | null;
    }>;
  }): Promise<OrderWithItems> {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const orderNumber = this.generateOrderNumber();
      try {
        return await this.prisma.$transaction(async (tx) => {
          for (const item of data.items) {
            const updated = await tx.productVariant.updateMany({
              where: { id: item.variant.id, stock: { gte: item.quantity } },
              data: { stock: { decrement: item.quantity } },
            });
            if (updated.count === 0) {
              throw new ConflictException(
                `O estoque de "${item.variant.product.name}" (${item.variant.size} / ${item.variant.color}) mudou. Revise seu carrinho.`,
              );
            }
          }

          return tx.order.create({
            data: {
              orderNumber,
              customerId: data.customerId,
              customerName: data.customerName,
              customerEmail: data.customerEmail,
              customerPhone: data.customerPhone,
              paymentMethod: data.paymentMethod,
              fulfillmentMethod: data.fulfillmentMethod,
              destinationAddress: data.destinationAddress,
              subtotal: data.subtotal,
              discount: data.discount,
              total: data.total,
              status: OrderStatus.AWAITING_CONFIRMATION,
              items: {
                create: data.items.map((item) => ({
                  productId: item.variant.product.id,
                  variantId: item.variant.id,
                  productName: item.variant.product.name,
                  productSlug: item.variant.product.slug,
                  imageUrl: item.imageUrl,
                  size: item.variant.size,
                  color: item.variant.color,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  originalPrice: item.originalPrice,
                  lineTotal: item.lineTotal,
                  position: item.position,
                })),
              },
            },
            include: orderInclude,
          });
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002' &&
          String(error.meta?.target ?? '').includes('order_number')
        ) {
          continue;
        }
        throw error;
      }
    }

    throw new InternalServerErrorException('Não foi possível gerar o número do pedido. Tente novamente.');
  }

  private mapOrder(order: OrderWithItems, settings: StoreSettings) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      subtotal: toNumber(order.subtotal),
      discount: toNumber(order.discount),
      total: toNumber(order.total),
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
      },
      paymentMethod: order.paymentMethod,
      fulfillmentMethod: order.fulfillmentMethod,
      destinationAddress: order.destinationAddress,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        productSlug: item.productSlug,
        imageUrl: item.imageUrl,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        unitPrice: toNumber(item.unitPrice),
        originalPrice: toNumber(item.originalPrice),
        lineTotal: toNumber(item.lineTotal),
        lineDiscount: toNumber(item.originalPrice.sub(item.unitPrice).mul(item.quantity)),
      })),
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      whatsappUrl: this.buildWhatsAppUrl(order, settings),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  private buildWhatsAppUrl(order: OrderWithItems, settings: StoreSettings): string | null {
    if (!settings.whatsapp) {
      return null;
    }

    const money = (value: Prisma.Decimal) =>
      toNumber(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const lines = order.items.map(
      (item, index) =>
        `${index + 1}. ${item.quantity}x ${item.productName}\n   Tam: ${item.size} | Cor: ${item.color}\n   ${money(item.unitPrice)} cada = ${money(item.lineTotal)}`,
    );

    const message = [
      `Olá! Gostaria de confirmar meu pedido na ${settings.storeName}.`,
      '',
      `*Pedido:* ${order.orderNumber}`,
      `*Cliente:* ${order.customerName}`,
      `*Telefone:* ${order.customerPhone}`,
      `*Pagamento:* ${{ CASH: 'Espécie', PIX: 'Pix', CREDIT_CARD: 'Cartão de crédito com acréscimo' }[order.paymentMethod] ?? order.paymentMethod}`,
      `*Retirada:* ${{ UBER_MOTO: 'Moto Uber', STORE_PICKUP: 'Retirada na Loja' }[order.fulfillmentMethod] ?? order.fulfillmentMethod}`,
      ...(order.destinationAddress ? [`*Endereço:* ${order.destinationAddress}`] : []),
      '',
      '*Itens:*',
      ...lines,
      '',
      `*Subtotal:* ${money(order.subtotal)}`,
      `*Desconto:* ${money(order.discount)}`,
      `*Total:* ${money(order.total)}`,
      '',
      'Pedido registrado pelo site. Aguardo a confirmação de disponibilidade e pagamento.',
    ].join('\n');

    return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  private generateOrderNumber(): string {
    const now = new Date();
    const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate(),
    ).padStart(2, '0')}`;
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return `TF-${date}-${suffix}`;
  }
}
