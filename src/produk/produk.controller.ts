import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { BuatProdukDto } from './dto/buat-produk.dto';
import { UbahProdukDto } from './dto/ubah-produk.dto';
import { ProdukService } from './produk.service';

@Controller('produk')
export class ProdukController {
  constructor(private readonly produkService: ProdukService) {}

  @Post()
  buat(@Body() dto: BuatProdukDto) {
    return this.produkService.buat(dto);
  }

  @Get()
  daftar() {
    return this.produkService.daftar();
  }

  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.produkService.detail(id);
  }

  @Patch(':id')
  ubah(@Param('id', ParseIntPipe) id: number, @Body() dto: UbahProdukDto) {
    return this.produkService.ubah(id, dto);
  }
}
