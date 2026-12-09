/**
 * Pemeriksa nilai ujian. Server harus sudah jalan (npm run start:dev).
 * Nilai yang dicatat = jumlah poin bagian yang lulus.
 * Jika bagian yang lulus berurutan dari A tanpa loncat, angka itu sama
 * dengan kolom "selesai sampai" di README.
 */
require('dotenv').config();

const fs = require('fs');
const path = require('path');

const port = bacaPort();
const BASE = process.env.BASE_URL || `http://localhost:${port}`;

const BAGIAN = [
  { kode: 'A', nama: 'Server dan MySQL lokal tersambung', poin: 10 },
  { kode: 'B', nama: 'Schema Prisma dan migrasi tabel', poin: 20 },
  { kode: 'C', nama: 'Form produk: tambah, tolak input salah, daftar', poin: 20 },
  { kode: 'D', nama: 'Detail produk dan ubah produk', poin: 15 },
  { kode: 'E', nama: 'Penjualan tersimpan dan total benar', poin: 10 },
  { kode: 'F', nama: 'Stok berkurang dan stok kurang ditolak', poin: 10 },
  { kode: 'G', nama: 'Simpan penjualan memakai prisma.$transaction', poin: 5 },
  { kode: 'H', nama: 'Daftar, detail, dan pembatalan nota', poin: 10 },
];

function bacaPort() {
  try {
    const env = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8');
    const ketemu = env.match(/^PORT\s*=\s*"?(\d+)"?/m);
    return ketemu ? ketemu[1] : '3000';
  } catch {
    return '3000';
  }
}

function tanpaKomentar(teks) {
  return teks.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

function bacaSchema() {
  const berkas = path.join(process.cwd(), 'prisma', 'schema.prisma');
  if (!fs.existsSync(berkas)) return '';
  return tanpaKomentar(fs.readFileSync(berkas, 'utf8'));
}

function adaMigrasi() {
  const akar = path.join(process.cwd(), 'prisma', 'migrations');
  if (!fs.existsSync(akar)) return false;
  let gabunganSql = '';
  const tumpukan = [akar];
  while (tumpukan.length > 0) {
    const folder = tumpukan.pop();
    for (const nama of fs.readdirSync(folder)) {
      const penuh = path.join(folder, nama);
      if (fs.statSync(penuh).isDirectory()) {
        if (!nama.includes('contoh_user')) tumpukan.push(penuh);
        continue;
      }
      if (nama.includes('contoh_user')) continue;
      if (!nama.endsWith('.sql')) continue;
      const sql = fs.readFileSync(penuh, 'utf8').toLowerCase();
      gabunganSql += `\n${sql}`;
    }
  }
  return (
    gabunganSql.includes('create table') &&
    gabunganSql.includes('produk') &&
    gabunganSql.includes('penjualan') &&
    gabunganSql.includes('detailpenjualan')
  );
}

function cekSchema() {
  const schema = bacaSchema();
  const modelUjian = ['Produk', 'Penjualan', 'DetailPenjualan'];
  const modelHilang = modelUjian.filter(
    (nama) => !new RegExp(`^model\\s+${nama}\\s*\\{`, 'm').test(schema),
  );
  const jumlahRelasi = (schema.match(/@relation\s*\(/g) || []).length;
  const fieldWajib = [
    'nama',
    'harga',
    'stok',
    'kode',
    'total',
    'status',
    'items',
    'jumlah',
    'subtotal',
    'produkId',
    'penjualanId',
  ];
  const fieldHilang = fieldWajib.filter(
    (nama) => !new RegExp(`\\b${nama}\\b`).test(schema),
  );
  const mysql = /provider\s*=\s*"mysql"/.test(schema);
  const alasan = [];
  if (!mysql) alasan.push('provider datasource harus tetap "mysql"');
  if (modelHilang.length > 0) {
    alasan.push(
      `model ujian belum ada: ${modelHilang.join(', ')}. Model User hanya contoh.`,
    );
  }
  if (jumlahRelasi < 2) alasan.push('relasi @relation kurang (wajib minimal 2)');
  if (fieldHilang.length > 0) {
    alasan.push(`field belum ada di schema: ${fieldHilang.join(', ')}`);
  }
  return {
    schemaSiap: alasan.length === 0,
    migrasi: adaMigrasi(),
    alasan,
  };
}

function adaTransaksiPrisma() {
  const akar = path.join(process.cwd(), 'src');
  if (!fs.existsSync(akar)) return false;
  const tumpukan = [akar];
  while (tumpukan.length > 0) {
    const folder = tumpukan.pop();
    for (const nama of fs.readdirSync(folder)) {
      const penuh = path.join(folder, nama);
      if (fs.statSync(penuh).isDirectory()) {
        tumpukan.push(penuh);
        continue;
      }
      if (!nama.endsWith('.ts')) continue;
      const isi = tanpaKomentar(fs.readFileSync(penuh, 'utf8'));
      if (isi.includes('$transaction')) return true;
    }
  }
  return false;
}

async function minta(method, jalur, body) {
  const respon = await fetch(`${BASE}${jalur}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const teks = await respon.text();
  let data = null;
  try {
    data = teks ? JSON.parse(teks) : null;
  } catch {
    data = teks;
  }
  return { status: respon.status, data };
}

function cuplikan(data) {
  const teks = typeof data === 'string' ? data : JSON.stringify(data);
  if (!teks) return '(badan respons kosong)';
  return teks.length > 280 ? `${teks.slice(0, 280)}...` : teks;
}

function angka(nilai) {
  const hasil = Number(nilai);
  return Number.isFinite(hasil) ? hasil : NaN;
}

function cariProduk(daftar, id) {
  if (!Array.isArray(daftar)) return null;
  return daftar.find((item) => angka(item.id) === angka(id)) ?? null;
}

async function main() {
  const hasil = new Map();
  const catat = (kode, lulus, catatan) => {
    hasil.set(kode, { lulus, catatan });
  };

  const stempel = Date.now();
  const namaTeh = `Es Teh Uji ${stempel}`;
  const namaRoti = `Roti Uji ${stempel}`;
  const kodeNota = `NOTA-UJI-${stempel}`;

  let serverHidup = false;
  try {
    const kesehatan = await minta('GET', '/kesehatan');
    serverHidup = true;
    const tubuh = kesehatan.data;
    const tersambung =
      kesehatan.status === 200 &&
      tubuh &&
      typeof tubuh === 'object' &&
      tubuh.database === 'terhubung';
    catat(
      'A',
      tersambung,
      tersambung
        ? 'GET /kesehatan melaporkan database terhubung.'
        : `Respons kesehatan tidak sesuai (${kesehatan.status}): ${cuplikan(tubuh)}`,
    );
  } catch (error) {
    catat(
      'A',
      false,
      `Server tidak terjangkau di ${BASE}. Jalankan npm run start:dev di terminal lain. ${
        error instanceof Error ? error.message : ''
      }`,
    );
  }

  const schema = cekSchema();
  if (!schema.schemaSiap) {
    catat('B', false, schema.alasan.join('; ') || 'Schema belum lengkap.');
  } else if (!schema.migrasi && !serverHidup) {
    catat(
      'B',
      false,
      'Model ujian sudah ada, tetapi migrasi tabel kantin belum ada. Jangan mengubah folder contoh_user. Jalankan npx prisma migrate dev --name init.',
    );
  } else if (!schema.migrasi) {
    catat(
      'B',
      false,
      'Nama field sudah ada, tetapi migrasi tabel kantin belum ditemukan. Migrasi contoh_user tidak dihitung. Jalankan npx prisma migrate dev --name init lalu ulangi npm run nilai.',
    );
  } else {
    catat('B', true, 'Minimal 3 model, relasi, kamus field, dan file migrasi ada.');
  }

  if (!serverHidup) {
    for (const kode of ['C', 'D', 'E', 'F', 'H']) {
      catat(kode, false, 'Belum diuji karena server tidak berjalan.');
    }
    catat(
      'G',
      false,
      adaTransaksiPrisma()
        ? 'prisma.$transaction ada di kode, tetapi perilaku rollback belum bisa diuji karena server mati.'
        : 'Belum ditemukan prisma.$transaction di src, dan server juga tidak berjalan.',
    );
    cetak(hasil);
    return;
  }

  let idTeh = null;
  let idRoti = null;
  let idNota = null;
  let hargaTeh = 3000;
  let hargaRoti = 6000;

  try {
    const salah = await minta('POST', '/produk', {
      nama: '',
      harga: 0,
      stok: -1,
    });
    const teh = await minta('POST', '/produk', {
      nama: namaTeh,
      harga: hargaTeh,
      stok: 10,
    });
    const roti = await minta('POST', '/produk', {
      nama: namaRoti,
      harga: 5000,
      stok: 4,
    });
    const daftar = await minta('GET', '/produk');

    const tehOk =
      (teh.status === 201 || teh.status === 200) &&
      teh.data &&
      teh.data.nama === namaTeh &&
      angka(teh.data.harga) === hargaTeh &&
      angka(teh.data.stok) === 10 &&
      angka(teh.data.id) > 0;
    const rotiOk =
      (roti.status === 201 || roti.status === 200) &&
      roti.data &&
      angka(roti.data.id) > 0;
    const daftarOk =
      daftar.status === 200 &&
      Array.isArray(daftar.data) &&
      daftar.data.some((item) => item.nama === namaTeh) &&
      daftar.data.some((item) => item.nama === namaRoti);
    const tolakOk = salah.status === 400;

    if (tehOk) idTeh = angka(teh.data.id);
    if (rotiOk) idRoti = angka(roti.data.id);

    const alasanC = [];
    if (!tolakOk) {
      alasanC.push(
        `input tidak valid harus status 400, yang kembali ${salah.status}: ${cuplikan(salah.data)}`,
      );
    }
    if (!tehOk) {
      alasanC.push(`POST /produk belum sesuai: ${teh.status} ${cuplikan(teh.data)}`);
    }
    if (!rotiOk) {
      alasanC.push(`produk kedua gagal: ${roti.status} ${cuplikan(roti.data)}`);
    }
    if (!daftarOk) {
      alasanC.push(
        `GET /produk harus array yang memuat kedua produk: ${daftar.status} ${cuplikan(daftar.data)}`,
      );
    }
    catat('C', alasanC.length === 0, alasanC.join(' | ') || 'Tambah, tolak, dan daftar produk benar.');
  } catch (error) {
    catat('C', false, error instanceof Error ? error.message : String(error));
  }

  try {
    if (!idTeh || !idRoti) {
      catat('D', false, 'Detail dan ubah belum diuji karena tambah produk belum lulus.');
    } else {
      const hilang = await minta('GET', '/produk/99999999');
      const detail = await minta('GET', `/produk/${idRoti}`);
      const ubah = await minta('PATCH', `/produk/${idRoti}`, { harga: hargaRoti });
      const hargaNol = await minta('PATCH', `/produk/${idTeh}`, { harga: 0 });
      const setelahUbah = await minta('GET', `/produk/${idRoti}`);

      const alasanD = [];
      if (hilang.status !== 404) {
        alasanD.push(`produk yang tidak ada harus 404, dapat ${hilang.status}`);
      }
      if (!(detail.status === 200 && detail.data && detail.data.nama === namaRoti)) {
        alasanD.push(`GET /produk/:id gagal: ${detail.status} ${cuplikan(detail.data)}`);
      }
      if (!(ubah.status === 200 && angka(ubah.data && ubah.data.harga) === hargaRoti)) {
        alasanD.push(`PATCH harga gagal: ${ubah.status} ${cuplikan(ubah.data)}`);
      }
      if (
        !(
          setelahUbah.status === 200 &&
          setelahUbah.data &&
          setelahUbah.data.nama === namaRoti &&
          angka(setelahUbah.data.stok) === 4 &&
          angka(setelahUbah.data.harga) === hargaRoti
        )
      ) {
        alasanD.push(
          `setelah PATCH, nama dan stok harus tetap, harga menjadi 6000: ${cuplikan(setelahUbah.data)}`,
        );
      }
      if (hargaNol.status !== 400) {
        alasanD.push(`PATCH harga 0 harus 400, dapat ${hargaNol.status}`);
      }
      catat('D', alasanD.length === 0, alasanD.join(' | ') || 'Detail, 404, dan PATCH produk benar.');
    }
  } catch (error) {
    catat('D', false, error instanceof Error ? error.message : String(error));
  }

  let totalNota = hargaTeh * 2 + hargaRoti;
  let nota = null;
  try {
    if (!idTeh || !idRoti) {
      catat('E', false, 'Penjualan belum diuji karena produk belum berhasil dibuat.');
      catat('F', false, 'Stok belum diuji karena produk belum berhasil dibuat.');
    } else {
      nota = await minta('POST', '/penjualan', {
        kode: kodeNota,
        items: [
          { produkId: idTeh, jumlah: 2 },
          { produkId: idRoti, jumlah: 1 },
        ],
      });
      const duplikat = await minta('POST', '/penjualan', {
        kode: kodeNota,
        items: [{ produkId: idTeh, jumlah: 1 }],
      });

      const items = nota.data && Array.isArray(nota.data.items) ? nota.data.items : null;
      const itemTeh = items && items.find((item) => angka(item.produkId) === idTeh);
      const itemRoti = items && items.find((item) => angka(item.produkId) === idRoti);
      const subtotalBenar =
        itemTeh &&
        itemRoti &&
        angka(itemTeh.jumlah) === 2 &&
        angka(itemTeh.harga) === hargaTeh &&
        angka(itemTeh.subtotal) === hargaTeh * 2 &&
        angka(itemRoti.jumlah) === 1 &&
        angka(itemRoti.harga) === hargaRoti &&
        angka(itemRoti.subtotal) === hargaRoti;
      const notaOk =
        (nota.status === 201 || nota.status === 200) &&
        nota.data &&
        nota.data.kode === kodeNota &&
        angka(nota.data.total) === totalNota &&
        String(nota.data.status).toUpperCase() === 'SELESAI' &&
        subtotalBenar;

      if (notaOk) idNota = angka(nota.data.id);

      const alasanE = [];
      if (!notaOk) {
        alasanE.push(
          `POST /penjualan harus menyimpan kode, status SELESAI, items, dan total ${totalNota}. Dapat ${nota.status} ${cuplikan(nota.data)}`,
        );
      }
      if (duplikat.status !== 400) {
        alasanE.push(`kode nota yang sama harus 400, dapat ${duplikat.status}`);
      }
      catat('E', alasanE.length === 0, alasanE.join(' | ') || 'Nota, detail, total, dan kode unik benar.');

      const daftarProduk = await minta('GET', '/produk');
      const tehKini = cariProduk(daftarProduk.data, idTeh);
      const rotiKini = cariProduk(daftarProduk.data, idRoti);
      const stokBerkurang =
        tehKini && rotiKini && angka(tehKini.stok) === 8 && angka(rotiKini.stok) === 3;

      const gagal = await minta('POST', '/penjualan', {
        kode: `${kodeNota}-HABIS`,
        items: [{ produkId: idRoti, jumlah: 10 }],
      });
      const daftarSetelahGagal = await minta('GET', '/produk');
      const daftarNota = await minta('GET', '/penjualan');
      const tehTetap = cariProduk(daftarSetelahGagal.data, idTeh);
      const rotiTetap = cariProduk(daftarSetelahGagal.data, idRoti);
      const stokTidakBerubah =
        tehTetap &&
        rotiTetap &&
        angka(tehTetap.stok) === (stokBerkurang ? 8 : angka(tehKini && tehKini.stok)) &&
        angka(rotiTetap.stok) === (stokBerkurang ? 3 : angka(rotiKini && rotiKini.stok));
      const daftarNotaBisaDibaca = Array.isArray(daftarNota.data);
      const notaGagalTidakAda = daftarNotaBisaDibaca
        ? !daftarNota.data.some((item) => item.kode === `${kodeNota}-HABIS`)
        : true;

      const alasanF = [];
      if (!notaOk) {
        alasanF.push('penjualan pertama belum benar, jadi pengurangan stok belum dinilai.');
      } else if (!stokBerkurang) {
        alasanF.push(
          `setelah nota, stok es teh harus 8 dan roti 3. Dapat teh=${tehKini && tehKini.stok}, roti=${rotiKini && rotiKini.stok}`,
        );
      }
      if (gagal.status !== 400) {
        alasanF.push(`jumlah melebihi stok harus 400, dapat ${gagal.status} ${cuplikan(gagal.data)}`);
      }
      if (notaOk && gagal.status === 400 && !stokTidakBerubah) {
        alasanF.push('saat stok tidak cukup, stok tidak boleh berubah.');
      }
      if (notaOk && gagal.status === 400 && daftarNotaBisaDibaca && !notaGagalTidakAda) {
        alasanF.push('nota yang ditolak karena stok kurang tidak boleh tersimpan.');
      }
      const lulusF =
        notaOk && stokBerkurang && gagal.status === 400 && stokTidakBerubah && notaGagalTidakAda;
      catat(
        'F',
        Boolean(lulusF),
        alasanF.join(' | ') || 'Stok berkurang saat berhasil dan tidak berubah saat ditolak.',
      );
    }
  } catch (error) {
    if (!hasil.has('E')) catat('E', false, error instanceof Error ? error.message : String(error));
    if (!hasil.has('F')) catat('F', false, error instanceof Error ? error.message : String(error));
  }

  const transaksi = adaTransaksiPrisma();
  const bagianF = hasil.get('F');
  if (transaksi && bagianF && bagianF.lulus) {
    catat('G', true, 'prisma.$transaction ada di src dan penolakan stok tidak menyisakan data.');
  } else if (!transaksi) {
    catat('G', false, 'Belum ada pemanggilan prisma.$transaction di folder src (komentar tidak dihitung).');
  } else {
    catat(
      'G',
      false,
      'prisma.$transaction ditemukan, tetapi uji stok tidak lulus jadi rollback belum terbukti.',
    );
  }

  try {
    if (!idNota) {
      catat('H', false, 'Daftar dan pembatalan belum diuji karena nota pertama belum tersimpan dengan id.');
    } else {
      const daftar = await minta('GET', '/penjualan');
      const detail = await minta('GET', `/penjualan/${idNota}`);
      const batal = await minta('PATCH', `/penjualan/${idNota}/batal`);
      const batalLagi = await minta('PATCH', `/penjualan/${idNota}/batal`);
      const produkAkhir = await minta('GET', '/produk');
      const tehAkhir = cariProduk(produkAkhir.data, idTeh);
      const rotiAkhir = cariProduk(produkAkhir.data, idRoti);

      const adaDiDaftar =
        daftar.status === 200 &&
        Array.isArray(daftar.data) &&
        daftar.data.some((item) => item.kode === kodeNota && Array.isArray(item.items));
      const detailOk =
        detail.status === 200 &&
        detail.data &&
        detail.data.kode === kodeNota &&
        Array.isArray(detail.data.items) &&
        detail.data.items.length === 2;
      const batalOk =
        batal.status === 200 &&
        batal.data &&
        String(batal.data.status).toUpperCase() === 'BATAL';
      const stokKembali =
        tehAkhir && rotiAkhir && angka(tehAkhir.stok) === 10 && angka(rotiAkhir.stok) === 4;
      const tolakBatalKedua = batalLagi.status === 400;
      const stokTidakDobel =
        tehAkhir && rotiAkhir && angka(tehAkhir.stok) === 10 && angka(rotiAkhir.stok) === 4;

      const alasanH = [];
      if (!adaDiDaftar) alasanH.push(`GET /penjualan harus array berisi nota dan items: ${daftar.status} ${cuplikan(daftar.data)}`);
      if (!detailOk) alasanH.push(`GET /penjualan/:id gagal: ${detail.status} ${cuplikan(detail.data)}`);
      if (!batalOk) alasanH.push(`PATCH batal harus status BATAL: ${batal.status} ${cuplikan(batal.data)}`);
      if (!stokKembali) {
        alasanH.push(
          `setelah batal, stok harus kembali ke 10 dan 4. Dapat teh=${tehAkhir && tehAkhir.stok}, roti=${rotiAkhir && rotiAkhir.stok}`,
        );
      }
      if (!tolakBatalKedua) alasanH.push(`batal kedua kali harus 400, dapat ${batalLagi.status}`);
      if (tolakBatalKedua && !stokTidakDobel) alasanH.push('batal kedua kali tidak boleh menambah stok lagi.');

      catat(
        'H',
        alasanH.length === 0,
        alasanH.join(' | ') || 'Daftar, detail, dan pembatalan mengembalikan stok.',
      );
    }
  } catch (error) {
    catat('H', false, error instanceof Error ? error.message : String(error));
  }

  cetak(hasil);
}

function cetak(hasil) {
  console.log('');
  console.log('========================================');
  console.log('HASIL PEMERIKSAAN UJIAN KASIR KANTIN');
  console.log('========================================');

  let jumlah = 0;
  let prefixPutus = false;
  let nilaiBerurutan = 0;
  let tahapTerakhir = 'belum ada';

  for (const bagian of BAGIAN) {
    const info = hasil.get(bagian.kode) || {
      lulus: false,
      catatan: 'Tidak ada hasil.',
    };
    const status = info.lulus ? 'LULUS' : 'GAGAL';
    const dapat = info.lulus ? bagian.poin : 0;
    if (info.lulus) jumlah += bagian.poin;
    if (!prefixPutus && info.lulus) {
      nilaiBerurutan += bagian.poin;
      tahapTerakhir = `${bagian.kode}. ${bagian.nama}`;
    } else if (!info.lulus) {
      prefixPutus = true;
    }
    console.log(`[${status}] ${bagian.kode}. ${bagian.nama}`);
    console.log(`        poin ${dapat}/${bagian.poin} — ${info.catatan}`);
  }

  const adaLoncat = jumlah !== nilaiBerurutan;
  const nilaiDicatat = jumlah;
  const tuntas = nilaiDicatat >= 75;

  console.log('----------------------------------------');
  console.log(`Nilai: ${nilaiDicatat}`);
  if (!adaLoncat) {
    console.log(`Selesai sampai: ${tahapTerakhir}`);
    console.log(`Nilai pada tabel selesai-sampai: ${nilaiBerurutan}`);
  } else {
    console.log(`Selesai berurutan hanya sampai: ${tahapTerakhir} (nilai ${nilaiBerurutan}).`);
    console.log('Ada tahap yang loncat. Nilai dicatat dari jumlah bagian yang lulus.');
  }
  console.log(tuntas ? 'Ketuntasan: TUNTAS' : 'Ketuntasan: BELUM TUNTAS');
  console.log(
    tuntas
      ? 'Nilai tambah: DAPAT, karena nilai mencapai syarat minimal 75.'
      : 'Nilai tambah: TIDAK DAPAT. Syarat minimal adalah 75.',
  );
  console.log('========================================');
  console.log('');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
