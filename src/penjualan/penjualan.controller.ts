import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { BuatPenjualanDto } from './dto/buat-penjualan.dto';
import { PenjualanService } from './penjualan.service';

@Controller('penjualan')
export class PenjualanController {
  constructor(private readonly penjualanService: PenjualanService) {}

  @Post()
  buat(@Body() dto: BuatPenjualanDto) {
    return this.penjualanService.buat(dto);
  }

  @Get()
  daftar() {
    return this.penjualanService.daftar();
  }

  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.penjualanService.detail(id);
  }

  @Patch(':id/batal')
  batal(@Param('id', ParseIntPipe) id: number) {
    return this.penjualanService.batal(id);
  }
}
