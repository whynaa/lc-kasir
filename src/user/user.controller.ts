import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { BuatUserDto } from './dto/buat-user.dto';
import { UbahUserDto } from './dto/ubah-user.dto';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  buat(@Body() dto: BuatUserDto) {
    return this.userService.buat(dto);
  }

  @Get()
  daftar() {
    return this.userService.daftar();
  }

  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.userService.detail(id);
  }

  @Patch(':id')
  ubah(@Param('id', ParseIntPipe) id: number, @Body() dto: UbahUserDto) {
    return this.userService.ubah(id, dto);
  }

  @Delete(':id')
  hapus(@Param('id', ParseIntPipe) id: number) {
    return this.userService.hapus(id);
  }
}
