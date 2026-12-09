-- Jalankan sekali di phpMyAdmin (tab SQL) atau lewat mysql CLI.
-- File ini hanya membuat database kosong.
-- Tabel TIDAK dibuat di sini. Tabel dibuat lewat Prisma Migrate
-- setelah model di schema.prisma selesai.

CREATE DATABASE IF NOT EXISTS kantin_sekolah
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
