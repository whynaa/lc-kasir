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

export class ItemPenjualanDto {
  @IsInt()
  @Min(1)
  produkId: number;

  @IsInt()
  @Min(1)
  jumlah: number;
}

export class BuatPenjualanDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  kode: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemPenjualanDto)
  items: ItemPenjualanDto[];
}
