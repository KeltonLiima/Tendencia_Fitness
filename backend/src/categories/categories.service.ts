import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Category, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CategoryDto } from './dto/category.dto';
import { slugify } from '../common/utils/slug';

type CategoryWithCount = Category & { _count: { products: number } };

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublic() {
    const categories = await this.prisma.category.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: { where: { active: true } } } } },
    });
    return categories.map((category) => this.map(category));
  }

  async listAdmin() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return categories.map((category) => this.map(category));
  }

  async create(dto: CategoryDto) {
    const slug = await this.uniqueSlug(dto.slug || dto.name);
    try {
      const category = await this.prisma.category.create({
        data: {
          name: dto.name.trim(),
          slug,
          description: dto.description?.trim() || null,
          imageUrl: dto.imageUrl?.trim() || null,
          active: dto.active ?? true,
        },
        include: { _count: { select: { products: true } } },
      });
      return this.map(category);
    } catch (error) {
      this.handleUniqueError(error);
    }
  }

  async update(id: string, dto: CategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    const slug = await this.uniqueSlug(dto.slug || dto.name, id);
    try {
      const category = await this.prisma.category.update({
        where: { id },
        data: {
          name: dto.name.trim(),
          slug,
          description: dto.description?.trim() || null,
          imageUrl: dto.imageUrl?.trim() || null,
          active: dto.active ?? existing.active,
        },
        include: { _count: { select: { products: true } } },
      });
      return this.map(category);
    } catch (error) {
      this.handleUniqueError(error);
    }
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) {
      throw new NotFoundException('Categoria não encontrada.');
    }
    if (category._count.products > 0) {
      throw new ConflictException(
        'Não é possível excluir uma categoria com produtos vinculados. Desative a categoria ou mova os produtos.',
      );
    }
    await this.prisma.category.delete({ where: { id } });
    return { message: 'Categoria excluída com sucesso.' };
  }

  private map(category: CategoryWithCount) {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
      active: category.active,
      productCount: category._count.products,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  private async uniqueSlug(value: string, excludeId?: string): Promise<string> {
    const base = slugify(value) || 'categoria';
    let slug = base;
    let suffix = 2;

    while (
      await this.prisma.category.findFirst({
        where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
        select: { id: true },
      })
    ) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }

    return slug;
  }

  private handleUniqueError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ConflictException('Já existe uma categoria com este slug.');
    }
    throw error;
  }
}
