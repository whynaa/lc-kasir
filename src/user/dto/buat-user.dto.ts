import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class BuatUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  namaLengkap: string;

  @IsEmail()
  @MaxLength(100)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telepon?: string;
}
