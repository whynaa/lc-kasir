import { Injectable, NotImplementedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BuatProdukDto } from './dto/buat-produk.dto';
import { UbahProdukDto } from './dto/ubah-produk.dto';

@Injectable()
export class ProdukService {
  constructor(private readonly prisma: PrismaService) {}

  buat(dto: BuatProdukDto) {
    throw new NotImplementedException('Lengkapi ProdukService.buat');
  }

  daftar() {
    throw new NotImplementedException('Lengkapi ProdukService.daftar');
  }

  detail(id: number) {
    throw new NotImplementedException('Lengkapi ProdukService.detail');
  }

  ubah(id: number, dto: UbahProdukDto) {
    throw new NotImplementedException('Lengkapi ProdukService.ubah');
  }
}
