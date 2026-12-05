import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LocalImagesService } from '../uploads/local-images.service';
import { ProductDto, ProductImageDto, ProductVariantDto } from './dto/product.dto';
import { AdminProductQueryDto, ProductQueryDto } from './dto/product-query.dto';
import { slugify } from '../common/utils/slug';
import { toNumber } from '../common/utils/money';

const productInclude = {
  category: true,
  images: { orderBy: [{ isMain: 'desc' }, { position: 'asc' }] },
  variants: { orderBy: [{ size: 'asc' }, { color: 'asc' }] },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storedImages: LocalImagesService,
  ) {}

  async listPublic(query: ProductQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const search = query.search?.trim();

    const where: Prisma.ProductWhereInput = {
      active: true,
      category: { active: true, ...(query.category ? { slug: query.category } : {}) },
      ...(query.featured !== undefined ? { featured: query.featured } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput[] =
      query.sort === 'best_sellers'
        ? [{ salesCount: 'desc' }, { createdAt: 'desc' }]
        : query.sort === 'name'
          ? [{ name: 'asc' }]
          : [{ createdAt: 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: items.map((product) => this.mapProduct(product, false)),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findPublicBySlug(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, active: true, category: { active: true } },
      include: productInclude,
    });
    if (!product) {
      throw new NotFoundException('Produto não encontrado.');
    }
    return this.mapProduct(product, false);
  }

  async listAdmin(query: AdminProductQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.ProductWhereInput = {
      ...(query.status === 'active' ? { active: true } : {}),
      ...(query.status === 'inactive' ? { active: false } : {}),
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: items.map((product) => this.mapProduct(product, true)),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findAdminById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });
    if (!product) {
      throw new NotFoundException('Produto não encontrado.');
    }
    return this.mapProduct(product, true);
  }

  async create(dto: ProductDto) {
    const prepared = await this.prepare(dto);
    const slug = await this.uniqueSlug(dto.slug || dto.name);

    try {
      const product = await this.prisma.product.create({
        data: {
          name: dto.name.trim(),
          slug,
          description: dto.description.trim(),
          categoryId: dto.categoryId,
          originalPrice: prepared.originalPrice,
          promoPrice: prepared.promoPrice,
          active: dto.active ?? true,
          featured: dto.featured ?? false,
          images: {
            create: prepared.images.map(({ id: _imageId, ...image }) => image),
          },
          variants: {
            create: prepared.variants.map(({ id: _variantId, ...variant }) => variant),
          },
        },
        include: productInclude,
      });
      return this.mapProduct(product, true);
    } catch (error) {
      this.handleKnownError(error);
    }
  }

  async update(id: string, dto: ProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: { select: { id: true } } },
    });
    if (!existing) {
      throw new NotFoundException('Produto não encontrado.');
    }

    const prepared = await this.prepare(dto);
    const slug = await this.uniqueSlug(dto.slug || dto.name, id);
    const existingVariantIds = new Set(existing.variants.map((variant) => variant.id));
    const keepVariantIds = dto.variants
      .map((variant) => variant.id)
      .filter((variantId): variantId is string => Boolean(variantId && existingVariantIds.has(variantId)));

    try {
      const product = await this.prisma.$transaction(async (tx) => {
        await tx.productImage.deleteMany({ where: { productId: id } });

        if (keepVariantIds.length > 0) {
          await tx.productVariant.deleteMany({
            where: { productId: id, id: { notIn: keepVariantIds } },
          });
        } else {
          await tx.productVariant.deleteMany({ where: { productId: id } });
        }

        for (const variant of prepared.variants) {
          if (variant.id && existingVariantIds.has(variant.id)) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data: { size: variant.size, color: variant.color, stock: variant.stock },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                size: variant.size,
                color: variant.color,
                stock: variant.stock,
              },
            });
          }
        }

        return tx.product.update({
          where: { id },
          data: {
            name: dto.name.trim(),
            slug,
            description: dto.description.trim(),
            categoryId: dto.categoryId,
            originalPrice: prepared.originalPrice,
            promoPrice: prepared.promoPrice,
            active: dto.active ?? existing.active,
            featured: dto.featured ?? existing.featured,
            images: { create: prepared.images.map(({ id: _imageId, ...image }) => image) },
          },
          include: productInclude,
        });
      });

      const keptPublicIds = new Set(
        prepared.images.map((image) => image.publicId).filter((publicId): publicId is string => Boolean(publicId)),
      );
      const keptUrls = new Set(prepared.images.map((image) => image.url));
      const removedImages = existing.images.filter(
        (image) => !keptUrls.has(image.url) && (!image.publicId || !keptPublicIds.has(image.publicId)),
      );
      await Promise.all(removedImages.map((image) => this.storedImages.deleteImage(image.publicId)));

      return this.mapProduct(product, true);
    } catch (error) {
      this.handleKnownError(error);
    }
  }

  async remove(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { images: { select: { publicId: true } } },
    });
    if (!product) {
      throw new NotFoundException('Produto não encontrado.');
    }

    await this.prisma.product.delete({ where: { id } });
    await Promise.all(product.images.map((image) => this.storedImages.deleteImage(image.publicId)));

    return { message: 'Produto excluído com sucesso.' };
  }

  private async prepare(dto: ProductDto) {
    const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
    if (!category) {
      throw new BadRequestException('Categoria não encontrada.');
    }

    const originalPrice = new Prisma.Decimal(dto.originalPrice.toFixed(2));
    const promoPrice =
      dto.promoPrice !== undefined && dto.promoPrice !== null
        ? new Prisma.Decimal(dto.promoPrice.toFixed(2))
        : null;

    if (promoPrice && promoPrice.greaterThanOrEqualTo(originalPrice)) {
      throw new BadRequestException('O preço promocional deve ser menor que o preço original.');
    }

    const variantKeys = new Set<string>();
    const variants = dto.variants.map((variant) => {
      const size = variant.size.trim();
      const color = variant.color.trim();
      const key = `${size.toLowerCase()}::${color.toLowerCase()}`;
      if (variantKeys.has(key)) {
        throw new BadRequestException(`A variação "${size} / ${color}" está duplicada.`);
      }
      variantKeys.add(key);
      return {
        id: variant.id,
        size,
        color,
        stock: variant.stock,
      };
    });

    const mainIndex = Math.max(
      0,
      dto.images.findIndex((image) => image.isMain),
    );

    const images = dto.images.map((image: ProductImageDto, index: number) => ({
      id: undefined,
      url: image.url.trim(),
      publicId: image.publicId?.trim() || null,
      alt: image.alt?.trim() || dto.name.trim(),
      isMain: index === mainIndex,
      position: index,
    }));

    return { originalPrice, promoPrice, variants, images };
  }

  private mapProduct(product: ProductWithRelations, admin: boolean) {
    const originalPrice = toNumber(product.originalPrice);
    const price = toNumber(product.promoPrice ?? product.originalPrice);
    const totalStock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
    const sizes = [...new Set(product.variants.map((variant) => variant.size))];
    const colors = [...new Set(product.variants.map((variant) => variant.color))];
    const mainImage = product.images.find((image) => image.isMain) ?? product.images[0];

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      category: {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug,
      },
      originalPrice,
      promoPrice: product.promoPrice ? toNumber(product.promoPrice) : null,
      price,
      discountPercent:
        product.promoPrice && originalPrice > 0
          ? Math.round((1 - price / originalPrice) * 100)
          : 0,
      active: product.active,
      featured: product.featured,
      salesCount: product.salesCount,
      totalStock,
      inStock: totalStock > 0,
      sizes,
      colors,
      mainImage: mainImage?.url ?? null,
      images: product.images.map((image) => ({
        id: image.id,
        url: image.url,
        alt: image.alt,
        isMain: image.isMain,
        position: image.position,
        ...(admin ? { publicId: image.publicId } : {}),
      })),
      variants: product.variants.map((variant) => ({
        id: variant.id,
        size: variant.size,
        color: variant.color,
        stock: variant.stock,
      })),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private async uniqueSlug(value: string, excludeId?: string): Promise<string> {
    const base = slugify(value) || 'produto';
    let slug = base;
    let suffix = 2;

    while (
      await this.prisma.product.findFirst({
        where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
        select: { id: true },
      })
    ) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }

    return slug;
  }

  private handleKnownError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException(
          'Já existe um produto com este slug ou uma variação com o mesmo tamanho e cor.',
        );
      }
      if (error.code === 'P2003') {
        throw new BadRequestException('Categoria inválida.');
      }
    }
    throw error;
  }
}
