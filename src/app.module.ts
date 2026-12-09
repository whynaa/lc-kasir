import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { PenjualanModule } from './penjualan/penjualan.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProdukModule } from './produk/produk.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UserModule,
    ProdukModule,
    PenjualanModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
