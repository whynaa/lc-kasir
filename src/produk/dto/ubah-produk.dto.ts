import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class UbahProdukDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nama?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  harga?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  stok?: number;
}
