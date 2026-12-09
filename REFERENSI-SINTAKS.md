# Referensi sintaks offline

Baca file ini saat internet sudah dimatikan.

Contoh program yang sudah bisa dijalankan ada di folder `src/user` (CRUD User: DTO, service, controller, module). Tiru susunan file itu. Contoh itu tidak memuat relasi, stok, dan transaksi database.

Cuplikan di bawah memakai urusan **gudang** (`Barang`, `Mutasi`) untuk pola yang belum ada di CRUD User. Ujianmu urusan **kantin** (`Produk`, `Penjualan`, `DetailPenjualan`). Samakan polanya, ganti nama dan aturannya sesuai README.

---

## 1. Model dan relasi

```prisma
model Rak {
  id     Int     @id @default(autoincrement())
  nama   String  @db.VarChar(100)
  barang Barang[]
}

model Barang {
  id        Int      @id @default(autoincrement())
  nama      String   @db.VarChar(100)
  jumlah    Int
  rak       Rak      @relation(fields: [rakId], references: [id])
  rakId     Int
  baris     BarisMutasi[]
}

model Mutasi {
  id          Int           @id @default(autoincrement())
  keterangan  String        @unique @db.VarChar(50)
  baris       BarisMutasi[]
}

model BarisMutasi {
  id        Int    @id @default(autoincrement())
  mutasi    Mutasi @relation(fields: [mutasiId], references: [id])
  mutasiId  Int
  barang    Barang @relation(fields: [barangId], references: [id])
  barangId  Int
  jumlah    Int
}
```

Satu induk punya banyak baris: nama relasi di induk adalah array. Di anak, simpan foreign key (`mutasiId`, `barangId`) plus `@relation`.

Setelah mengubah schema:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Ulangi `npx prisma generate` setiap kali schema berubah. Server yang sedang `start:dev` kadang perlu dimatikan lalu dinyalakan lagi supaya tipe barunya terbaca.

---

## 2. File Nest untuk ujian sudah ada

`src/produk` dan `src/penjualan` sudah berisi module, controller, DTO, dan service. Keduanya sudah didaftarkan di `app.module.ts`. Jangan menjalankan `nest g` untuk nama itu, karena file-nya akan bentrok.

Yang ditulis siswa adalah isi method di `produk.service.ts` dan `penjualan.service.ts`, plus model di `schema.prisma`.

`PrismaModule` sudah `@Global()`. `PrismaService` sudah masuk lewat constructor service. Tidak perlu menulis `PrismaModule` lagi di `imports`.

---

## 3. DTO form input

`ValidationPipe` di `main.ts` sudah aktif.

- `whitelist` membuang field yang tidak tertulis di DTO.
- `forbidNonWhitelisted` menolak field asing dengan status 400.
- `transform` mengubah tipe sesuai deklarasi DTO.

File `src/barang/dto/buat-barang.dto.ts`:

```typescript
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class BuatBarangDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama: string;

  @IsInt()
  @Min(0)
  jumlah: number;
}
```

Field yang boleh kosong saat ubah data:

```typescript
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class UbahBarangDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  jumlah?: number;
}
```

Array bersarang (dipakai body yang berisi daftar):

```typescript
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class BarisDto {
  @IsInt()
  @Min(1)
  barangId: number;

  @IsInt()
  @Min(1)
  jumlah: number;
}

export class BuatMutasiDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  keterangan: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BarisDto)
  baris: BarisDto[];
}
```

`@Type(() => BarisDto)` wajib. Tanpa itu, isi array tidak divalidasi.

---

## 4. Controller

```typescript
import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { BarangService } from './barang.service';
import { BuatBarangDto } from './dto/buat-barang.dto';
import { UbahBarangDto } from './dto/ubah-barang.dto';

@Controller('barang')
export class BarangController {
  constructor(private readonly barangService: BarangService) {}

  @Post()
  buat(@Body() dto: BuatBarangDto) {
    return this.barangService.buat(dto);
  }

  @Get()
  daftar() {
    return this.barangService.daftar();
  }

  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.barangService.detail(id);
  }

  @Patch(':id')
  ubah(@Param('id', ParseIntPipe) id: number, @Body() dto: UbahBarangDto) {
    return this.barangService.ubah(id, dto);
  }
}
```

`@Post()` sudah menghasilkan status 201. `@Get()` dan `@Patch()` menghasilkan 200.

Melempar kesalahan:

```typescript
import { BadRequestException, NotFoundException } from '@nestjs/common';

throw new NotFoundException('Data tidak ditemukan');
throw new BadRequestException('Jumlah melebihi stok');
```

`NotFoundException` menjadi HTTP 404. `BadRequestException` menjadi HTTP 400.

Path khusus ditulis utuh, misalnya `@Patch(':id/batal')`.

---

## 5. Service dan Prisma Client

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BuatBarangDto } from './dto/buat-barang.dto';
import { UbahBarangDto } from './dto/ubah-barang.dto';

@Injectable()
export class BarangService {
  constructor(private readonly prisma: PrismaService) {}

  buat(dto: BuatBarangDto) {
    return this.prisma.barang.create({ data: dto });
  }

  daftar() {
    return this.prisma.barang.findMany({ orderBy: { id: 'asc' } });
  }

  async detail(id: number) {
    const barang = await this.prisma.barang.findUnique({ where: { id } });
    if (!barang) {
      throw new NotFoundException('Barang tidak ditemukan');
    }
    return barang;
  }

  async ubah(id: number, dto: UbahBarangDto) {
    await this.detail(id);
    return this.prisma.barang.update({ where: { id }, data: dto });
  }
}
```

Nama `this.prisma.barang` mengikuti nama model `Barang` dengan huruf awal kecil. Model `Produk` dipanggil `this.prisma.produk`. Model `DetailPenjualan` dipanggil `this.prisma.detailPenjualan`.

Menambah dan mengurangi angka yang sudah tersimpan:

```typescript
await this.prisma.barang.update({
  where: { id: 1 },
  data: { jumlah: { decrement: 2 } },
});

await this.prisma.barang.update({
  where: { id: 1 },
  data: { jumlah: { increment: 2 } },
});
```

Menyimpan induk bersama anak-anaknya:

```typescript
await this.prisma.mutasi.create({
  data: {
    keterangan: 'MUTASI-1',
    baris: {
      create: [
        { barangId: 1, jumlah: 2 },
        { barangId: 2, jumlah: 1 },
      ],
    },
  },
  include: { baris: true },
});
```

Nama `baris` pada `create` harus sama dengan nama field relasi di model induk. Di ujian, relasi itu diminta bernama `items`.

Membaca induk beserta anaknya:

```typescript
await this.prisma.mutasi.findMany({
  include: { baris: true },
  orderBy: { id: 'asc' },
});
```

---

## 6. Kode unik yang bentrok

Jika field diberi `@unique` dan data yang sama disimpan lagi, Prisma melempar kode `P2002`.

```typescript
import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

try {
  return await this.prisma.mutasi.create({ data: dto });
} catch (error) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    throw new BadRequestException('Kode sudah dipakai');
  }
  throw error;
}
```

---

## 7. Transaksi database

Pakai ini supaya beberapa penulisan berhasil bersama-sama, atau gagal bersama-sama. Jika di dalam callback ada `throw`, penulisan yang sudah terjadi di transaksi itu dibatalkan.

```typescript
import { BadRequestException } from '@nestjs/common';

await this.prisma.$transaction(async (tx) => {
  const barang = await tx.barang.findUnique({ where: { id: barangId } });
  if (!barang) {
    throw new BadRequestException('Barang tidak ditemukan');
  }
  if (barang.jumlah < jumlahDiminta) {
    throw new BadRequestException('Jumlah melebihi persediaan');
  }

  const hasil = await tx.mutasi.create({
    data: {
      keterangan,
      baris: { create: [{ barangId, jumlah: jumlahDiminta }] },
    },
    include: { baris: true },
  });

  await tx.barang.update({
    where: { id: barangId },
    data: { jumlah: { decrement: jumlahDiminta } },
  });

  return hasil;
});
```

Di dalam callback, pakai `tx`, bukan `this.prisma`. `this.prisma` di dalam callback berjalan di luar transaksi.

`BadRequestException` yang dilempar dari dalam `$transaction` tetap menjadi HTTP 400, dan perubahan di transaksi itu tidak tersimpan.

---

## 8. Cek tipe cepat

Jika editor berkata `Property 'produk' does not exist`, schema sudah berubah tetapi client belum dibuat ulang:

```bash
npx prisma generate
```

Lalu hentikan `npm run start:dev` dengan Ctrl+C dan jalankan lagi.
