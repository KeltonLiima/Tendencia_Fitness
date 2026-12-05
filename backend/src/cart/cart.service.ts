import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ValidateCartDto } from './dto/validate-cart.dto';
import { toNumber } from '../common/utils/money';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async validate(dto: ValidateCartDto) {
    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      quantities.set(item.variantId, (quantities.get(item.variantId) ?? 0) + item.quantity);
    }

    for (const [variantId, quantity] of quantities) {
      if (quantity > 99) {
        throw new BadRequestException('A quantidade máxima por variação é 99 unidades.');
      }
      if (quantity < 1) {
        throw new BadRequestException('Quantidade inválida.');
      }
      if (!variantId) {
        throw new BadRequestException('Variação inválida.');
      }
    }

    const variants = await this.prisma.productVariant.findMany({
      where: { id: { in: [...quantities.keys()] } },
      include: {
        product: {
          include: {
            images: { where: { isMain: true }, take: 1 },
          },
        },
      },
    });

    const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
    let subtotal = new Prisma.Decimal(0);
    let discount = new Prisma.Decimal(0);
    let total = new Prisma.Decimal(0);
    let hasIssues = false;

    const items = [...quantities.entries()].map(([variantId, quantity]) => {
      const variant = variantMap.get(variantId);

      if (!variant) {
        hasIssues = true;
        return {
          variantId,
          productId: null,
          productName: null,
          productSlug: null,
          imageUrl: null,
          size: null,
          color: null,
          quantity,
          unitPrice: null,
          originalPrice: null,
          lineTotal: null,
          stock: 0,
          available: false,
          active: false,
          message: 'Esta variação não está mais disponível.',
        };
      }

      const unitPrice = variant.product.promoPrice ?? variant.product.originalPrice;
      const originalPrice = variant.product.originalPrice;
      const lineTotal = unitPrice.mul(quantity);
      const lineDiscount = originalPrice.sub(unitPrice).mul(quantity);
      const active = variant.product.active;
      const available = active && variant.stock >= quantity;

      subtotal = subtotal.add(originalPrice.mul(quantity));
      discount = discount.add(lineDiscount);
      total = total.add(lineTotal);

      if (!available) {
        hasIssues = true;
      }

      return {
        variantId,
        productId: variant.product.id,
        productName: variant.product.name,
        productSlug: variant.product.slug,
        imageUrl: variant.product.images[0]?.url ?? null,
        size: variant.size,
        color: variant.color,
        quantity,
        unitPrice: toNumber(unitPrice),
        originalPrice: toNumber(originalPrice),
        lineTotal: toNumber(lineTotal),
        stock: variant.stock,
        available,
        active,
        message: !active
          ? 'Produto indisponível no momento.'
          : variant.stock < quantity
            ? `Estoque insuficiente: ${variant.stock} unidade(s) disponível(is).`
            : null,
      };
    });

    return {
      items,
      subtotal: toNumber(subtotal),
      discount: toNumber(discount),
      total: toNumber(total),
      hasIssues,
    };
  }
}
