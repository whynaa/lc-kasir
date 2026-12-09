import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class BuatProdukDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama: string;

  @IsInt()
  @Min(1)
  harga: number;

  @IsInt()
  @Min(0)
  stok: number;
}
