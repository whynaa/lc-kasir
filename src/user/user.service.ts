import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BuatUserDto } from './dto/buat-user.dto';
import { UbahUserDto } from './dto/ubah-user.dto';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  buat(dto: BuatUserDto) {
    return this.tangkapEmailSama(this.prisma.user.create({ data: dto }));
  }

  daftar() {
    return this.prisma.user.findMany({ orderBy: { id: 'asc' } });
  }

  async detail(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }
    return user;
  }

  async ubah(id: number, dto: UbahUserDto) {
    await this.detail(id);
    return this.tangkapEmailSama(
      this.prisma.user.update({ where: { id }, data: dto }),
    );
  }

  async hapus(id: number) {
    await this.detail(id);
    return this.prisma.user.delete({ where: { id } });
  }

  private async tangkapEmailSama<T>(janji: Promise<T>): Promise<T> {
    try {
      return await janji;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('Email sudah dipakai');
      }
      throw error;
    }
  }
}
