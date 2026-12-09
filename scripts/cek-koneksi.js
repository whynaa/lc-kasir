/**
 * Memeriksa apakah Prisma bisa menyambung ke MySQL di komputer ini.
 * Jalankan dari folder project: npm run cek
 */
require('dotenv').config();

const { PrismaClient } = require('@prisma/client');

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('GAGAL: DATABASE_URL kosong.');
    console.error('Salin .env.example menjadi .env, lalu isi koneksi MySQL lokal.');
    process.exit(1);
  }

  if (!process.env.DATABASE_URL.startsWith('mysql:')) {
    console.error('GAGAL: ujian ini memakai MySQL lokal, bukan Supabase/PostgreSQL.');
    console.error('DATABASE_URL harus diawali mysql:// dan host-nya 127.0.0.1.');
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    await prisma.$queryRaw`SELECT 1 AS hasil`;
    console.log('BERHASIL: MySQL lokal tersambung.');
    console.log('Berikutnya jalankan npm run start:dev');
    console.log('Lalu buka http://localhost:3000/kesehatan');
  } catch (error) {
    console.error('GAGAL menyambung ke MySQL lokal.');
    console.error(error instanceof Error ? error.message : error);
    console.error('');
    console.error('Periksa empat hal ini:');
    console.error('1. XAMPP: tombol Start pada MySQL sudah hijau.');
    console.error('2. Database kantin_sekolah sudah dibuat (file database/buat-database.sql).');
    console.error('3. File .env ada di folder project dan host-nya 127.0.0.1.');
    console.error('4. User dan password di DATABASE_URL sama dengan MySQL di komputer ini.');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
