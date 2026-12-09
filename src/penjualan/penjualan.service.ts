import { Injectable, NotImplementedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BuatPenjualanDto } from './dto/buat-penjualan.dto';

@Injectable()
export class PenjualanService {
  constructor(private readonly prisma: PrismaService) {}

  buat(dto: BuatPenjualanDto) {
    throw new NotImplementedException('Lengkapi PenjualanService.buat');
  }

  daftar() {
    throw new NotImplementedException('Lengkapi PenjualanService.daftar');
  }

  detail(id: number) {
    throw new NotImplementedException('Lengkapi PenjualanService.detail');
  }

  batal(id: number) {
    throw new NotImplementedException('Lengkapi PenjualanService.batal');
  }
}
