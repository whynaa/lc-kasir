import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? '3000';
  await app.listen(port);
  console.log(`Server berjalan di http://localhost:${port}`);
  console.log(`Cek koneksi: http://localhost:${port}/kesehatan`);
}

void bootstrap();
