import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';

@Injectable()
export class AdminUsersService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, email: true, phone: true, role: true, active: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, dto: AdminUpdateUserDto, actorId: string) {
    if (id === actorId && (!dto.active || dto.role !== Role.ADMIN)) {
      throw new BadRequestException('Não é possível desativar ou remover seu próprio perfil de administrador.');
    }
    const data = {
      name: dto.name.trim(), email: dto.email.trim().toLowerCase(), phone: dto.phone.trim(),
      role: dto.role, active: dto.active,
      ...(dto.password ? { passwordHash: await bcrypt.hash(dto.password, 12), resetTokenHash: null, resetTokenExpiresAt: null } : {}),
    };
    try {
      return await this.prisma.user.update({ where: { id }, data,
        select: { id: true, name: true, email: true, phone: true, role: true, active: true, createdAt: true },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Este e-mail já está sendo usado por outra conta.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Usuário não encontrado.');
      }
      throw error;
    }
  }
}
