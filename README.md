# Ujian Live Coding XI RPL — API Kasir Kantin

SMK Telkom Malang · keahlian fullstack · NestJS · Prisma 6 · MySQL lokal

Kantin sekolah butuh API untuk mencatat barang dan nota penjualan. Kamu mengerjakan di komputer laboratorium **tanpa internet** setelah jam persiapan selesai.

| Sesi | Durasi | Internet |
| --- | --- | --- |
| Persiapan | 1 jam | Nyala. Untuk clone, `npm ci`, dan memasang ekstensi. |
| Pengerjaan | 2 jam | Mati. Yang boleh dibuka hanya file di komputer ini. |

Nilai ujian **0–100**. **Tuntas** dan **syarat mendapat nilai tambah** adalah **75**. Di bawah 75 belum tuntas dan tidak mendapat nilai tambah.

Pekerjaan ini individu. Jangan memakai Supabase dan jangan membuka dokumentasi online saat 2 jam pengerjaan. Catatan yang sudah tersimpan di komputer sebelum internet dimatikan boleh dipakai. Sintaks yang sering lupa ada di [`REFERENSI-SINTAKS.md`](REFERENSI-SINTAKS.md).

---

## Selesai sampai tahap ini, nilainya sekian

Nilai dihitung dari tahap yang benar-benar jalan. Jika kamu mengerjakan berurutan lalu berhenti, pakai baris terakhir yang semua syaratnya terpenuhi.

| Selesai sampai | Nilai | Status |
| --- | ---: | --- |
| Belum ada yang berjalan | 0 | Belum tuntas |
| A. Server NestJS jalan dan MySQL lokal tersambung | 10 | Belum tuntas |
| B. Schema Prisma benar dan migrasi tabel sukses | 30 | Belum tuntas |
| C. Form produk: tambah, tolak input salah, dan daftar | 50 | Belum tuntas |
| D. Detail satu produk dan ubah produk | 65 | Belum tuntas |
| E. Penjualan tersimpan, detailnya ada, totalnya benar | **75** | **Tuntas, dapat nilai tambah** |
| F. Stok berkurang, dan stok yang tidak cukup ditolak tanpa mengubah data | 85 | Tuntas, dapat nilai tambah |
| G. Simpan penjualan memakai `prisma.$transaction` (gagal di tengah tidak menyisakan data) | 90 | Tuntas, dapat nilai tambah |
| H. Daftar nota, detail nota, dan pembatalan yang mengembalikan stok | **100** | Tuntas, dapat nilai tambah |

Rincian poin tiap tahap: A 10, B +20, C +20, D +15, E +10, F +10, G +5, H +10.

Jika ada tahap yang loncat (misalnya penjualan sudah benar tetapi ubah produk belum), guru menjumlahkan poin tahap yang lulus. `npm run nilai` mencetak angka itu.

Perintah pemeriksa ada di bagian [Cara mengetahui nilai](#cara-mengetahui-nilai). Pemeriksa membantu guru. Keputusan akhir tetap pada guru setelah melihat kode dan, bila perlu, tabel di phpMyAdmin.

---

## Yang sudah disediakan

Jangan menghapus bagian ini. Kamu memakai ulang, bukan menulis dari nol.

| File | Gunanya |
| --- | --- |
| `package.json` | NestJS 10, Prisma 6.19.0, class-validator. Versi Prisma dikunci agar tidak terpasang Prisma 7. |
| `src/main.ts` | Server dan `ValidationPipe` untuk form input. |
| `src/app.module.ts` | Module utama. Nanti module buatanmu didaftarkan di sini. |
| `src/app.controller.ts` | `GET /kesehatan` untuk bukti koneksi. |
| `src/prisma/` | `PrismaService` yang sudah dihubungkan ke Nest. Module-nya global. |
| `prisma/schema.prisma` | Koneksi MySQL dan model contoh `User`. Model ujian masih kosong. |
| `src/user/` | Contoh CRUD User yang sudah jalan. Bukan bagian yang dinilai. |
| `src/produk/` | Resource produk. Route dan DTO sudah ada. Service masih kosong. |
| `src/penjualan/` | Resource transaksi penjualan. Route dan DTO sudah ada. Service masih kosong. |
| `database/buat-database.sql` | Perintah SQL untuk membuat database kosong, bukan tabel. |
| `.env.example` | Contoh koneksi MySQL lokal. |
| `uji.http` | Contoh permintaan API. |
| `REFERENSI-SINTAKS.md` | Pola kode untuk dibuka saat internet mati. |
| `scripts/uji-nilai.js` | Penghitung nilai. |

Bentuk folder ujian. Yang kamu isi adalah model di schema dan isi method di service.

```text
prisma/schema.prisma                 sudah ada: model User. Model ujian kamu yang menambah
prisma/migrations/                   sudah ada: tabel User saja
src/user/                            contoh CRUD jadi, jangan dihapus
src/produk/produk.controller.ts      route sudah disambungkan
src/produk/dto/                      validasi form produk sudah ada
src/produk/produk.service.ts         kamu isi method-nya
src/penjualan/penjualan.controller.ts route sudah disambungkan
src/penjualan/dto/                   validasi form nota sudah ada
src/penjualan/penjualan.service.ts   kamu isi method-nya
```

## Contoh kode: CRUD User

Folder `src/user` adalah program utuh yang boleh kamu baca saat internet mati. Bandingkan dengan `src/produk` dan `src/penjualan`: di sana controller dan DTO sudah terpasang, service-nya masih melempar `NotImplementedException`. Ganti isi method service mengikuti pola `UserService`.

Jangan membuat resource baru dengan `nest g` untuk produk atau penjualan. File dan pendaftarannya di `app.module.ts` sudah ada. Jangan menghapus model `User`, folder `src/user`, atau migrasi `prisma/migrations/20251209100000_contoh_user`.

| Perintah | Method dan path | Body |
| --- | --- | --- |
| Tambah | `POST /user` | `namaLengkap`, `email`, `telepon` (telepon boleh tidak dikirim) |
| Daftar | `GET /user` | — |
| Detail | `GET /user/1` | — |
| Ubah | `PATCH /user/1` | field yang ingin diubah, termasuk `aktif` |
| Hapus | `DELETE /user/1` | — |

Email wajib berbentuk email dan tidak boleh sama dengan user lain. Email kembar dibalas 400. Id yang tidak ada dibalas 404. `aktif` otomatis `true` saat data dibuat.

Yang belum ada di contoh ini, dan menjadi bagian soal: relasi antar model, hitungan total, pengurangan stok, dan `prisma.$transaction`. Pola relasi dan transaksi ada di [`REFERENSI-SINTAKS.md`](REFERENSI-SINTAKS.md).

---

## Soal

Buat API kasir kantin. Halaman web tidak wajib. "Form input" pada ujian ini adalah body JSON yang divalidasi seperti isian form. "Transaksi" adalah nota penjualan yang mengubah stok dan, pada nilai di atas 75, disimpan sebagai satu transaksi database.

Harga dalam **rupiah bilangan bulat**. Jangan memakai pecahan.

### Kamus data

Tulis tiga model di `prisma/schema.prisma`. Nama model dan nama field di bawah ini wajib, supaya respons JSON langsung cocok dan pemeriksa nilai bisa menilai semua komputer dengan cara yang sama.

**Produk** — barang yang dijual

| Field | Aturan |
| --- | --- |
| `id` | angka otomatis, primary key |
| `nama` | teks wajib, paling panjang 100 karakter |
| `harga` | bilangan bulat, lebih dari 0 |
| `stok` | bilangan bulat, minimal 0 |

**Penjualan** — satu nota

| Field | Aturan |
| --- | --- |
| `id` | angka otomatis, primary key |
| `kode` | teks wajib, unik, paling panjang 50 karakter |
| `total` | bilangan bulat hasil hitungan, bukan diketik bebas oleh klien |
| `status` | teks `SELESAI` saat nota dibuat, menjadi `BATAL` jika dibatalkan |
| `items` | relasi ke banyak `DetailPenjualan` |

**DetailPenjualan** — satu baris barang di dalam nota

| Field | Aturan |
| --- | --- |
| `id` | angka otomatis, primary key |
| `penjualanId` | foreign key ke `Penjualan` |
| `produkId` | foreign key ke `Produk` |
| `jumlah` | bilangan bulat, minimal 1 |
| `harga` | harga produk **pada saat nota dibuat** |
| `subtotal` | `harga × jumlah` |

Satu penjualan punya banyak detail. Satu detail milik satu penjualan dan satu produk. Satu produk bisa muncul di banyak detail. Relasi itu kamu yang menuliskan dengan `@relation`. Contoh sintaks relasi, dengan nama yang sengaja berbeda, ada di referensi.

Provider datasource harus tetap `mysql`. Jangan dikembalikan ke `postgresql`.

### Aturan bisnis

1. Nama produk tidak boleh kosong. Harga harus lebih dari 0. Stok tidak boleh negatif.
2. Ubah produk hanya mengubah field yang dikirim. Field lain tetap.
3. Satu nota boleh berisi lebih dari satu jenis produk. `items` minimal satu baris.
4. `subtotal` baris = harga produk saat itu dikali jumlah.
5. `total` nota = jumlah seluruh subtotal. Jangan percaya angka total yang dikirim klien. Body penjualan tidak memuat harga dan total.
6. Harga yang tersimpan di detail tidak berubah walaupun harga produk nanti diubah.
7. Kode nota tidak boleh sama dengan nota yang sudah ada. Balas 400.
8. Jika produk tidak ada, atau jumlah melebihi stok, tolak dengan 400. Stok tidak berubah dan nota tidak tersimpan.
9. Jika penjualan diterima, stok tiap produk berkurang sesuai jumlah. Barang yang sama tidak perlu dikirim dua kali dalam satu nota.
10. Penulisan nota, detail, dan pengurangan stok berada dalam `prisma.$transaction`. Jika salah satu gagal, tidak boleh ada nota tanpa stok yang berkurang, atau stok yang berkurang tanpa nota.
11. Membatalkan nota mengubah status menjadi `BATAL` dan mengembalikan stok. Nota yang sudah batal tidak boleh dibatalkan lagi (400) dan stok tidak bertambah dua kali.
12. Data yang tidak ditemukan dibalas 404.

---

## Kontrak API

Base URL: `http://localhost:3000`

Kirim JSON dengan header `Content-Type: application/json`. Field di luar kontrak ditolak karena `forbidNonWhitelisted` sudah menyala.

Respons boleh memuat field tambahan (misalnya waktu buat). Field yang tertulis di bawah wajib ada. `GET` daftar mengembalikan **array**, bukan objek pembungkus.

### Produk

`POST /produk` → 201

```json
{ "nama": "Es Teh", "harga": 3000, "stok": 20 }
```

Balasan memuat `id`, `nama`, `harga`, `stok`.

Input berikut → 400:

```json
{ "nama": "", "harga": 0, "stok": -1 }
```

`GET /produk` → 200, array produk.

`GET /produk/1` → 200, atau 404 jika id tidak ada.

`PATCH /produk/1` → 200. Body boleh berisi sebagian field, aturan angka tetap berlaku. Harga 0 ditolak.

```json
{ "harga": 3500 }
```

### Penjualan

`POST /penjualan` → 201

```json
{
  "kode": "NOTA-001",
  "items": [
    { "produkId": 1, "jumlah": 2 },
    { "produkId": 2, "jumlah": 1 }
  ]
}
```

Balasan:

```json
{
  "id": 1,
  "kode": "NOTA-001",
  "total": 11000,
  "status": "SELESAI",
  "items": [
    { "produkId": 1, "jumlah": 2, "harga": 3000, "subtotal": 6000 },
    { "produkId": 2, "jumlah": 1, "harga": 5000, "subtotal": 5000 }
  ]
}
```

Angka di contoh itu benar hanya jika harga es teh masih 3000 dan roti masih 5000. Kalau harga sudah diubah, pakai harga yang tersimpan saat nota dibuat.

`GET /penjualan` → 200, array nota. Setiap nota memuat `items`.

`GET /penjualan/1` → 200 dengan bentuk yang sama, atau 404.

`PATCH /penjualan/1/batal` → 200, `status` menjadi `BATAL`, stok produk kembali. Pemanggilan kedua → 400.

---

## Definition of Done

Centang dari kode dan dari percobaan di `uji.http` atau `npm run nilai`. Satu tahap selesai hanya jika semua kotaknya benar.

### A. Koneksi — selesai sampai sini = 10

- [ ] MySQL di komputer ini menyala.
- [ ] Database `kantin_sekolah` ada, dan `.env` memakai `127.0.0.1`.
- [ ] `npm run cek` menulis `BERHASIL`.
- [ ] `GET /kesehatan` memuat `"database": "terhubung"`.

### B. Database — selesai sampai sini = 30

- [ ] Ada model `Produk`, `Penjualan`, dan `DetailPenjualan` dengan field pada kamus data.
- [ ] Ada minimal dua `@relation` yang menghubungkan detail ke nota dan detail ke produk.
- [ ] `kode` unik.
- [ ] `npx prisma migrate dev --name init` sukses. Muncul folder migrasi baru selain `20251209100000_contoh_user`, dan SQL-nya membuat tabel ujian.
- [ ] `npx prisma generate` sukses setelah schema terakhir.

### C. Form produk — selesai sampai sini = 50

- [ ] `POST /produk` menyimpan data yang valid dan membalas 201.
- [ ] Nama kosong, harga 0, atau stok negatif dibalas 400 dan tidak tersimpan.
- [ ] `GET /produk` mengembalikan array.

### D. Detail dan ubah produk — selesai sampai sini = 65

- [ ] `GET /produk/:id` mengembalikan satu produk.
- [ ] Id yang tidak ada dibalas 404.
- [ ] `PATCH /produk/:id` mengubah field yang dikirim dan membiarkan field lain tetap.
- [ ] Harga 0 saat ubah data dibalas 400.

### E. Transaksi penjualan — selesai sampai sini = 75 (tuntas)

- [ ] `POST /penjualan` menyimpan nota dan seluruh baris `items`.
- [ ] `harga` tiap baris adalah harga produk saat itu.
- [ ] `subtotal` dan `total` sesuai aturan hitung.
- [ ] `status` nota baru adalah `SELESAI`.
- [ ] Kode yang sama kedua kali dibalas 400.

Tahap E belum mewajibkan stok berubah. Siswa yang selesai sampai sini sudah tuntas dan berhak nilai tambah.

### F. Stok — selesai sampai sini = 85

- [ ] Penjualan yang diterima mengurangi `stok` sesuai jumlah tiap produk.
- [ ] Jumlah yang melebihi stok dibalas 400.
- [ ] Pada penolakan itu, stok tetap dan nota gagal tidak tersimpan.

### G. Transaksi database — selesai sampai sini = 90

- [ ] Alur simpan penjualan memakai `this.prisma.$transaction`.
- [ ] Create nota, create detail, dan update stok memakai klien transaksi (`tx`), bukan `this.prisma` di dalam callback.
- [ ] Penolakan stok terjadi di dalam transaksi itu sehingga tidak ada data setengah jadi.

### H. Laporan dan batal — selesai sampai sini = 100

- [ ] `GET /penjualan` dan `GET /penjualan/:id` memuat nota beserta `items`.
- [ ] `PATCH /penjualan/:id/batal` mengubah status menjadi `BATAL` dan mengembalikan stok.
- [ ] Pembatalan kedua kali dibalas 400 dan stok tidak bertambah lagi.

---

## Apa yang harus terpasang

### Sebelum hari ujian, oleh guru atau laboran

Empat perangkat ini dipasang di setiap komputer lab. Pengunduhan installer tidak muat di jam persiapan jika dilakukan bersama-sama.

1. [Git](https://git-scm.com/download/win)
2. [Node.js 22 LTS](https://nodejs.org) (Node.js 20 juga boleh). Jangan memakai rilis bernomor ganjil kecuali sudah dicoba di lab.
3. [Visual Studio Code](https://code.visualstudio.com)
4. [XAMPP](https://www.apachefriends.org) untuk MySQL/MariaDB. XAMPP terbaru memakai MariaDB. Itu kompatibel dengan Prisma provider `mysql`.

Salinan `node_modules` dari Mac atau Linux **tidak bisa** dipakai di Windows. Mesin Prisma berbeda tiap sistem operasi. Jika jaringan lab lambat, jalankan `npm ci` sekali di satu PC Windows lab, lalu salin folder project **beserta** `node_modules` ke PC Windows lain yang Node.js-nya sama. Cara biasa tetap: tiap siswa menjalankan `npm ci` pada jam persiapan.

### Pada jam persiapan, oleh siswa

Internet masih nyala. Selesaikan daftar ini sebelum internet dimatikan. Kalau `npm ci` belum selesai, ujian 2 jam tidak bisa dilanjutkan secara offline.

```bash
git --version
node -v
npm -v
```

`node -v` minimal `v20`.

---

## Jam persiapan — perintah yang dijalankan

Buka terminal di folder yang kamu pilih, lalu clone repositori yang diberikan guru.

```bash
git clone <URL-REPOSITORI-DARI-GURU>
cd ujian-kasir-kantin
npm ci
```

`npm ci` mengunduh NestJS, Prisma 6.19.0, class-validator, dan mesin query Prisma. Tunggu sampai selesai tanpa error. Perintah ini juga menjalankan `prisma generate`.

### MySQL lokal, pengganti Supabase

Dulu `DATABASE_URL` mengarah ke host `supabase.com` dengan provider PostgreSQL, dan komputer harus online. Pada ujian ini database ada di komputer lab.

| | Dulu, Supabase | Ujian ini |
| --- | --- | --- |
| Lokasi data | server di internet | MySQL/MariaDB di komputer ini |
| Provider Prisma | `postgresql` | `mysql` |
| Host | `db....supabase.co` | `127.0.0.1` |
| Port | 5432 atau 6543 | 3306 |
| Perlu internet saat API dipakai | ya | tidak, selama layanan MySQL menyala |

Langkah di XAMPP:

1. Buka XAMPP Control Panel.
2. Start **MySQL**. Tunggu sampai hijau. Apache hanya diperlukan jika kamu membuka phpMyAdmin.
3. Klik **Admin** pada baris MySQL, atau buka `http://localhost/phpmyadmin`.
4. Buka tab **SQL**.
5. Tempel isi file `database/buat-database.sql`, lalu jalankan.

Isi file itu hanya:

```sql
CREATE DATABASE IF NOT EXISTS kantin_sekolah
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Tanpa phpMyAdmin, dari Command Prompt:

```bat
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS kantin_sekolah CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Di Mac, jika MySQL sudah terpasang dan user root tidak memakai password:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS kantin_sekolah CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Salin contoh lingkungan menjadi `.env`.

```bat
copy .env.example .env
```

```bash
cp .env.example .env
```

Isi bawaan untuk XAMPP (user `root`, password kosong):

```text
DATABASE_URL="mysql://root:@127.0.0.1:3306/kantin_sekolah"
PORT=3000
```

Jika root punya password `rahasia`, tulis `mysql://root:rahasia@127.0.0.1:3306/kantin_sekolah`.

Pakai `127.0.0.1`, bukan `localhost`.

Terapkan tabel contoh User, cek koneksi, nyalakan server:

```bash
npm run siapkan
npm run start:dev
```

`npm run siapkan` membuat tabel `User` dari migrasi yang sudah ada di repo. Tabel produk dan penjualan belum dibuat di langkah ini.

Biarkan terminal `start:dev` tetap terbuka. Di browser buka:

```text
http://localhost:3000/kesehatan
```

Yang benar:

```json
{
  "status": "ok",
  "database": "terhubung",
  "pesan": "Server dan MySQL lokal siap. Lanjutkan mengerjakan soal."
}
```

Pasang ekstensi VS Code **REST Client** (penerbit Huachao Mao) lewat panel Extensions, atau:

```bash
code --install-extension humao.rest-client
```

Buka `uji.http`. Kirim blok kesehatan, lalu **Tambah user (contoh)**. Kesehatan harus memuat `"database": "terhubung"`. Tambah user harus membalas `id` dan `email`. Kalau ekstensi belum terpasang, GET kesehatan bisa dibuka di browser. Untuk POST di PowerShell pakai `curl.exe`, bukan `curl`:

```bat
curl.exe http://localhost:3000/kesehatan
curl.exe -X POST http://localhost:3000/user -H "Content-Type: application/json" -d "{\"namaLengkap\":\"Budi Santoso\",\"email\":\"budi@sekolah.id\",\"telepon\":\"081234567890\"}"
```

Persiapan selesai jika kesehatan sudah terhubung, contoh user berhasil disimpan, folder `node_modules` ada, dan file README serta `src/user` sudah terbuka. Setelah itu internet boleh dimatikan.

---

## Jam pengerjaan — perintah yang kamu jalankan

Urutan yang disarankan mengikuti tabel nilai. Berhenti di tahap E sudah tuntas.

### 1. Tulis model, lalu buat tabel

Edit `prisma/schema.prisma`. Jangan mengubah `generator`, `datasource`, dan model `User`. Tambahkan model ujian di bawahnya.

```bash
npx prisma migrate dev --name init
npx prisma generate
```

`migrate dev` membuat folder migrasi baru dan membuat tabel ujian. Folder `20251209100000_contoh_user` dibiarkan apa adanya. Butuh hak membuat database bayangan (shadow database). User `root` XAMPP sudah memilikinya. Tidak mengunduh apa pun jika jam persiapan tadi selesai.

Jika schema diubah lagi:

```bash
npx prisma migrate dev --name ubah_schema
npx prisma generate
```

### 2. Isi service yang sudah ada

Route produk dan penjualan sudah terdaftar. Jangan menjalankan `nest g` untuk keduanya.

File yang kamu isi:

- `src/produk/produk.service.ts` — tambah, daftar, detail, ubah
- `src/penjualan/penjualan.service.ts` — buat nota, daftar, detail, batal

Controller dan DTO sudah menyambungkan path serta validasi form. Method service sekarang membalas 501 sampai kamu menggantinya. Contoh method yang sudah selesai ada di `src/user/user.service.ts`.

Setelah `npx prisma generate`, model `Produk` dipakai sebagai `this.prisma.produk` dan model `Penjualan` sebagai `this.prisma.penjualan`. `PrismaService` sudah di-inject. Jangan menghapus `ConfigModule`, `PrismaModule`, `UserModule`, `ProdukModule`, `PenjualanModule`, dan `AppController`.

### 3. Nyalakan ulang server dan coba

Jika `start:dev` masih berjalan, simpan file dan perhatikan terminal. Jika tipe Prisma tidak ikut berubah, hentikan dengan Ctrl+C lalu:

```bash
npm run start:dev
```

Coba lewat `uji.http`.

### 4. Hitung nilai

Di terminal **kedua**, pada folder project, saat server masih jalan:

```bash
npm run nilai
```

---

## Cara mengetahui nilai

`npm run nilai` membuat produk dan nota bernama `Es Teh Uji ...` dan `Roti Uji ...`. Data itu boleh tinggal di database. Pemeriksa tidak menghapusnya karena API hapus memang tidak diwajibkan.

Contoh keluaran saat baru selesai koneksi dan schema:

```text
[LULUS] A. Server dan MySQL lokal tersambung
[LULUS] B. Schema Prisma dan migrasi tabel
[GAGAL] C. Form produk: tambah, tolak input salah, daftar
...
Nilai: 30
Selesai sampai: B. Schema Prisma dan migrasi tabel
Ketuntasan: BELUM TUNTAS
Nilai tambah: TIDAK DAPAT. Syarat minimal adalah 75.
```

Contoh saat nota sudah benar tetapi stok belum:

```text
Nilai: 75
Selesai sampai: E. Penjualan tersimpan dan total benar
Ketuntasan: TUNTAS
Nilai tambah: DAPAT, karena nilai mencapai syarat minimal 75.
```

Buat file `IDENTITAS.txt` di folder project, satu baris nama, satu baris kelas, satu baris nomor absen. File itu tidak dinilai, tetapi dipakai guru untuk mencatat nilai dari komputermu. Tidak perlu di-push.

---

## Yang tidak perlu kamu buat

- Halaman HTML
- Login dan JWT
- Supabase, Docker, atau database online
- Seed
- Tes Jest
- Deploy

---

## Jika macet tanpa internet

| Gejala | Yang dicek |
| --- | --- |
| `npm` bilang harus mengunduh paket, atau terminal mengajak `prisma@latest` | Abaikan ajakan upgrade. Ujian dikunci di Prisma 6.19.0. Jangan menjalankan `npm i prisma@latest`. Kalau paket lain belum terunduh, jam persiapan belum selesai — panggil guru. |
| `Cannot find module '@prisma/client'` | Jalankan `npx prisma generate`. |
| `Environment variable not found: DATABASE_URL` | File `.env` belum ada di folder project yang sama dengan `package.json`. |
| `P1001` Can't reach database server | MySQL di XAMPP belum Start, atau host bukan `127.0.0.1`, atau port bukan 3306. |
| `P1000` Authentication failed | User atau password di `DATABASE_URL` tidak sama dengan MySQL. |
| `P1003` Database does not exist | Database `kantin_sekolah` belum dibuat. |
| `P2002` | Data unik bentrok. Untuk kode nota, tangkap kode ini dan balas 400. Contohnya ada di referensi. |
| `P2003` | Foreign key tidak ketemu. `produkId` harus id produk yang sudah ada. |
| Error shadow database saat migrate | Pakai user yang boleh `CREATE DATABASE`, biasanya `root` XAMPP. |
| `Property 'produk' does not exist` | Schema sudah ditambah tetapi `npx prisma generate` belum dijalankan lagi. Nama di kode harus huruf awal kecil: model `Produk` menjadi `prisma.produk`. |
| Port 3000 sudah dipakai | Ganti `PORT` di `.env`, hentikan server, jalankan lagi. `npm run nilai` membaca port itu. |
| PowerShell `curl` aneh | Pakai `curl.exe`, atau REST Client. |
| Perubahan `.ts` tidak kelihatan | Lihat error di terminal `start:dev`. TypeScript yang gagal kompilasi tidak ikut jalan. |
| phpMyAdmin tidak terbuka | Start Apache dan MySQL. Prisma sendiri hanya butuh MySQL. |

Melihat tabel tanpa internet: phpMyAdmin → database `kantin_sekolah` → tabel yang dibuat migrasi. Kamu juga bisa menjalankan `npx prisma studio` hanya jika perintah itu masih bisa membuka peramban ke `localhost`. Studio tidak butuh internet, tetapi jangan menghabiskan waktu ujian di situ.

---

## Untuk guru dan laboran

Bagian ini bukan tugas siswa.

1. Pasang Git, Node.js 22 LTS, VS Code, dan XAMPP sebelum hari ujian.
2. Naikkan repositori ini ke GitHub **tanpa** kunci jawaban. Kunci tidak berada di folder ini.
3. Bagikan URL saat jam persiapan. Siswa menjalankan bagian persiapan sendiri.
4. Pastikan setiap PC sudah melihat `database: terhubung` sebelum internet dimatikan.
5. Saat menilai, minta siswa menjalankan `npm run nilai` dan buka `prisma/schema.prisma` plus service penjualan. Poin G tidak cukup dari teks `$transaction` yang tidak memuat create nota dan update stok.
6. Nilai yang dicatat adalah keluaran `Nilai:` (0–100). Tuntas dan berhak nilai tambah jika nilai itu 75 atau lebih. Besaran tambahan pada nilai rapor mengikuti kebijakan sekolah; ujian ini hanya menetapkan syaratnya.

Jangan menyalin folder dari laptop macOS ke lab Windows beserta `node_modules`.
