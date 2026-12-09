import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('kesehatan')
  async kesehatan() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        database: 'terhubung',
        pesan: 'Server dan MySQL lokal siap. Lanjutkan mengerjakan soal.',
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'gagal',
        database: 'tidak terhubung',
        pesan:
          'Periksa MySQL XAMPP sudah Start, database kantin_sekolah sudah dibuat, dan file .env.',
      });
    }
  }
}
