# Sistem Manajemen Internal Speedboat Makarti Jaya

Sistem internal untuk operasional, biaya, dan laporan speedboat rute Makarti
Jaya–Palembang. Aplikasi ini **bukan sistem e-tiket**: tidak ada pemesanan,
pembayaran, atau akun penumpang.

Status saat ini: **Fase 10 — Pengerasan dan serah terima selesai**.

Repositori: <https://github.com/Aryadp29/speedboat-internal> (publik).

## Ruang lingkup

- 4 kapal, 2 owner.
- 2 pelayaran per hari; setiap pelayaran adalah paket pulang-pergi.
- Tiga role: Owner, Sopir, dan ABK.
- Pencatatan jam keberangkatan/kedatangan, kendala, penumpang, BBM, pengeluaran,
  foto nota, verifikasi owner, pembatalan trip, perawatan, laporan, dan prediksi.

## Teknologi

| Lapisan     | Pilihan                                       |
| ----------- | --------------------------------------------- |
| Framework   | Next.js 16 (App Router), React 19             |
| Bahasa      | TypeScript strict                             |
| UI          | Tailwind CSS v4, shadcn/ui (Radix)            |
| Database    | PostgreSQL 16, Prisma 6.19.3 + Prisma Migrate |
| Validasi    | Zod                                           |
| Auth        | Cookie httpOnly bertanda tangan + bcrypt      |
| Grafik      | Recharts                                      |
| Test        | Vitest + Playwright                           |
| Lint/format | ESLint + Prettier                             |

Keputusan teknis lengkap ada di [`docs/DECISIONS.md`](docs/DECISIONS.md).
Panduan operasional, backup, dan restore ada di
[`docs/OPERATIONS.md`](docs/OPERATIONS.md). Checklist penerimaan dan batasan
yang diketahui ada di [`docs/HANDOVER.md`](docs/HANDOVER.md). Draf Section 5–10
untuk Progres Akhir, termasuk daftar bukti mitra yang masih diperlukan, ada di
[`docs/progres-akhir/`](docs/progres-akhir/README.md).

## Prasyarat

- Node.js **20.9 atau lebih baru** (mesin ini: 24.18.1).
- npm (mesin ini: 11.16.0).
- Git.
- PostgreSQL 16+ untuk produksi. Untuk development, proyek menyediakan
  PostgreSQL lokal lewat `embedded-postgres`; Docker tidak diperlukan.
- Browser Chromium untuk Playwright (unduh manual, lihat bawah).

## Menjalankan proyek

```bash
npm install
cp .env.example .env
```

Isi `AUTH_SECRET` dengan nilai acak yang panjang. `DATABASE_URL` default sudah
cocok dengan database lokal yang dijalankan proyek. Foto nota disimpan di
`UPLOAD_DIR` (default `./storage/receipts`) dan ukuran unggahannya dibatasi
`MAX_UPLOAD_SIZE_MB`.

Jalankan database lokal di terminal pertama:

```bash
npm run db:local
```

Di terminal kedua, siapkan skema dan data:

```bash
npm run db:migrate
npm run db:seed
npm run db:seed:dummy
npm run dev
```

Buka <http://localhost:3000>.

Pada Windows PowerShell, gunakan `Copy-Item .env.example .env` sebagai
pengganti `cp`. Database lokal ditulis ke `.pgdata/` (diabaikan Git). Tekan
Ctrl+C di terminal database untuk menghentikannya.

Untuk membuka aplikasi dari tablet atau HP di jaringan yang sama, jalankan dev
server dengan `npm run dev -- -H 0.0.0.0`, lalu buka
`http://<IP-komputer>:3000` dan izinkan port 3000 di firewall. Dev server sudah
mengizinkan origin IPv4 privat; hostname lain seperti tunnel dapat ditambahkan
lewat `ALLOWED_DEV_ORIGINS` (dipisah koma). Perubahan `next.config.ts`
memerlukan restart dev server, dan halaman di perangkat perlu dimuat ulang
setelahnya.

Untuk produksi, gunakan server PostgreSQL biasa, jalankan
`npx prisma migrate deploy`, lalu `npm run build && npm start`. Jangan memakai
cluster `embedded-postgres` untuk produksi.

## Backup dan operasi

- `npm run db:backup` membuat dump PostgreSQL format custom ke `./backups`
  (diabaikan Git). `npm run db:restore -- <berkas.dump>` memulihkannya dan
  memerlukan `CONFIRM_RESTORE=yes`.
- Keduanya memerlukan PostgreSQL client tools 16 (`pg_dump`/`pg_restore`).
  Bila tidak ada di `PATH`, set `PG_BIN_DIR`.
- Folder `UPLOAD_DIR` berisi foto nota dan harus dicadangkan bersama database.
- Endpoint `GET /api/health` mengembalikan 200 saat aplikasi dan database sehat,
  atau 503 saat database tidak terjangkau.
- Prosedur lengkap, jadwal retensi, pemantauan, dan penanganan masalah ada di
  [`docs/OPERATIONS.md`](docs/OPERATIONS.md).

## Script

| Perintah                 | Fungsi                                   |
| ------------------------ | ---------------------------------------- |
| `npm run dev`            | Menjalankan development server           |
| `npm run build`          | Build produksi                           |
| `npm start`              | Menjalankan hasil build                  |
| `npm run lint`           | ESLint                                   |
| `npm run lint:fix`       | ESLint dengan auto-fix                   |
| `npm run format`         | Prettier (menulis)                       |
| `npm run format:check`   | Prettier (memeriksa)                     |
| `npm run typecheck`      | TypeScript tanpa emit                    |
| `npm run test`           | Unit test Vitest                         |
| `npm run test:watch`     | Vitest mode watch                        |
| `npm run test:e2e`       | Playwright                               |
| `npm run check`          | lint + typecheck + unit test             |
| `npm run db:local`       | Menjalankan PostgreSQL lokal development |
| `npm run db:generate`    | Menghasilkan Prisma Client               |
| `npm run db:migrate`     | Membuat/menerapkan migrasi development   |
| `npm run db:seed`        | Seed data master dan akun development    |
| `npm run db:seed:dummy`  | Seed data operasional dummy 56 hari      |
| `npm run db:clean:dummy` | Menghapus semua data operasional dummy   |
| `npm run db:backup`      | Backup database dengan `pg_dump`         |
| `npm run db:restore`     | Restore database dari berkas dump        |
| `npm run db:studio`      | Prisma Studio                            |

Untuk Playwright, unduh browser sekali:

```bash
npx playwright install chromium
```

Pastikan database lokal berjalan dan seed master sudah diterapkan sebelum
menjalankan `npm run test:e2e`. Pengujian login memakai akun development.
Pengujian master data dan pelayaran membuat record uji unik pada tanggal jauh di
masa depan, lalu membersihkannya kembali melalui Prisma setelah selesai. E2E
dijalankan serial (`workers: 1`) karena tes berbagi satu database dan jadwal
sementara pada tes master data dapat memengaruhi pembuatan pelayaran otomatis.

## Autentikasi

- Halaman login: `/login`. Setelah masuk, pengguna diarahkan sesuai role:
  Owner ke `/owner`, Sopir ke `/sopir`, dan ABK ke `/abk`.
- Sesi disimpan pada cookie `speedboat_session` yang bertanda tangan HMAC-SHA256,
  `httpOnly`, `sameSite=lax`, dan `secure` di produksi. Masa berlaku tujuh hari.
- Role dan status akun dibaca ulang dari database pada setiap permintaan. Akun
  nonaktif langsung kehilangan akses.
- Setiap halaman terlindungi memeriksa role di server; layout hanya menyediakan
  kerangka tampilan.
- Login dibatasi maksimal lima kegagalan per IP + username dan dua puluh
  kegagalan per IP dalam 15 menit. Penghitung masih in-memory dan perlu
  penyimpanan bersama jika aplikasi dijalankan lebih dari satu instance.
- Login dan logout dicatat ke `audit_logs` secara best-effort.
- `AUTH_SECRET` wajib diisi minimal 32 karakter dan tidak boleh dibagikan.

## Master data

Halaman master data hanya dapat dibuka oleh Owner:

| Halaman            | Fungsi                                                         |
| ------------------ | -------------------------------------------------------------- |
| `/owner/users`     | Tambah/ubah akun, role, status aktif, dan reset password       |
| `/owner/vessels`   | Tambah/ubah kapal, kapasitas, status, dan masa berlaku dokumen |
| `/owner/routes`    | Tambah/ubah asal, tujuan, dan tarif per penumpang              |
| `/owner/schedules` | Tambah/ubah jadwal voyage berangkat/pulang                     |

- Data master tidak dihapus permanen. Akun dicabut aksesnya lewat status
  nonaktif, sedangkan kapal yang tidak beroperasi memakai status `perawatan`.
- Owner tidak dapat menonaktifkan akun sendiri, mengubah role akun sendiri, atau
  menghapus akses owner aktif terakhir.
- Password baru minimal 8 karakter. Saat mengubah akun, kolom password boleh
  dikosongkan bila tidak ingin mengganti password.
- Perubahan jadwal memengaruhi label perencanaan pada trip yang memakai jadwal
  tersebut. Jam aktual, catatan, dan verifikasi trip tidak berubah.
- Setiap perubahan master data dicatat ke `audit_logs`.

## Pelayaran dan trip

- `/owner/voyages` menampilkan pelayaran berdasarkan tanggal. Saat Owner membuka
  hari ini atau tanggal mendatang, sistem membuat dua pelayaran dan trip
  pulang-pergi secara otomatis dari jadwal aktif tanpa cron. Tanggal lampau tidak
  dibuatkan pelayaran baru.
- Owner menetapkan satu kapal aktif, satu sopir aktif, dan 2–3 ABK aktif dengan
  tepat satu pencatat pada `/owner/voyages/[id]`.
- Penugasan terkunci setelah trip memiliki data operasional atau verifikasi.
  Sebelum itu, penugasan masih dapat diubah.
- Sopir membuka `/sopir` untuk melihat ringkasan tugas hari ini. Setiap leg
  Berangkat dan Pulang menampilkan jam aktual, status laporan, catatan
  pengembalian, dan tombol aksi. Pada setiap trip, Sopir mengisi jam berangkat
  aktual, jam tiba aktual, dan catatan kendala opsional. Waktu diisi dalam WIB
  dan waktu tiba harus setelah waktu berangkat.
- ABK membuka `/abk` untuk melihat ringkasan pelayaran tempat ia ditugaskan,
  termasuk dua leg Berangkat dan Pulang beserta penumpang, BBM, total biaya, dan
  status isian. Hanya ABK pencatat yang melihat form input; ABK lain dapat
  melihat data yang sudah tercatat.
- Laporan yang sudah diisi langsung terlihat Owner, meskipun laporan pasangannya
  belum lengkap. Verifikasi tetap menunggu laporan Sopir dan ABK lengkap.
- ABK pencatat mengisi jumlah penumpang, volume dan biaya BBM, foto nota BBM,
  serta dapat menambah pengeluaran lain beserta foto notanya.
- Completeness trip: `belum` (belum ada isian), `sebagian` (baru sopir atau ABK),
  dan `lengkap` (sopir dan ABK sudah mengisi). Status warna: hijau untuk lengkap/
  terverifikasi, kuning untuk sebagian/menunggu, dan merah untuk dikembalikan
  atau dibatalkan.
- Data trip yang sudah terverifikasi tidak dapat diubah. Laporan yang
  dikembalikan dapat diperbaiki Sopir atau ABK pencatat dan otomatis masuk
  kembali ke antrean verifikasi.
- Trip yang tidak jadi beroperasi dapat dibatalkan Owner selama belum
  terverifikasi. Pembatalan wajib disertai alasan, tampil di area Sopir dan ABK,
  dan mengunci laporan tanpa menghapus data yang sudah tercatat.
- Trip yang laporannya sudah diisi muncul di `/owner/verifications`; tombol
  verifikasi baru tersedia setelah laporan Sopir dan ABK lengkap.
- Penugasan, laporan sopir, laporan ABK, perubahan pengeluaran, verifikasi, dan
  pengembalian trip dicatat ke `audit_logs`.

## Pengeluaran dan foto nota

- Setiap trip memiliki satu pengeluaran BBM aktif. Menyimpan ulang laporan ABK
  memperbarui nominal BBM, bukan membuat baris baru.
- Pengeluaran lain (misalnya biaya pelabuhan atau konsumsi kru) ditambahkan
  sebagai baris terpisah. Pengeluaran yang salah dibatalkan dengan status
  `voided_at`/`voided_by`, bukan dihapus permanen. Total hanya menghitung baris
  aktif.
- Foto nota wajib untuk BBM pertama dan setiap pengeluaran lain. Berkas diterima
  bila isinya benar-benar JPEG, PNG, WebP, atau PDF, dengan ukuran maksimal dari
  `MAX_UPLOAD_SIZE_MB`.
- Berkas disimpan di luar `public/` dengan nama UUID dan disajikan melalui
  `/api/receipts/[id]`. Owner, sopir pelayaran, dan ABK yang ditugaskan dapat
  membuka nota; pengguna lain menerima 404.
- Foto nota pengganti tidak menghapus berkas lama dari disk agar bukti
  sebelumnya tidak hilang. Aplikasi hanya menampilkan referensi terbaru.
- Menambah atau membatalkan pengeluaran tidak menandai ABK selesai; status
  `crew_filled_at` baru diisi saat laporan penumpang dan BBM disimpan.
- Estimasi pendapatan penumpang dihitung oleh modul terpisah
  `src/features/revenue/calculate.ts` dan disimpan sebagai `Revenue` dengan
  sumber `penumpang`. Nilai ini masih estimasi operasional.

## Verifikasi Owner

- Antrean `/owner/verifications` menampilkan trip berstatus `menunggu` yang sudah
  memiliki setidaknya satu laporan tersimpan. Laporan yang belum lengkap diberi
  label "Menunggu laporan Sopir/ABK", sedangkan verifikasi hanya tersedia setelah
  laporan Sopir dan ABK lengkap. Urutannya dari tanggal paling lama agar tidak
  ada laporan yang terlewat.
- Owner memverifikasi dari detail pelayaran setelah memeriksa jam aktual,
  penumpang, pengeluaran, dan foto nota. Verifikasi menetapkan status
  `terverifikasi`, penyetuju, dan waktu verifikasi.
- Data trip `terverifikasi` dikunci. Sopir dan ABK tidak lagi melihat form input,
  dan service menolak perubahan meskipun permintaan dikirim langsung.
- Pengembalian wajib disertai catatan. Status berubah menjadi `dikembalikan`,
  catatan tampil di area Sopir dan ABK, dan setelah laporan diperbaiki status
  kembali ke `menunggu` untuk diperiksa ulang.
- Owner dapat membuka kembali trip yang sudah terverifikasi melalui tindakan
  pengembalian yang disengaja. Tindakan ini juga wajib disertai catatan.
- Trip berstatus `menunggu` atau `dikembalikan` dapat dibatalkan dengan alasan
  5–1.000 karakter. Trip `terverifikasi` harus dibuka kembali lebih dulu agar
  pembatalan tidak menjadi jalan pintas mengubah data final. Trip `dibatalkan`
  tidak muncul di antrean verifikasi, laporan resmi, prediksi, atau hitungan
  laporan belum lengkap.
- Verifikasi, pengembalian, dan pembatalan dicatat sebagai `trip.verify`,
  `trip.return`, dan `trip.cancel` pada `audit_logs`.

## Perawatan kapal

- `/owner/maintenance` menampilkan riwayat perawatan semua kapal, dengan filter
  kapal dan rentang tanggal. Ringkasan menunjukkan jumlah catatan, total biaya
  yang tampil, dan jumlah kapal berstatus `perawatan`.
- Owner menambahkan catatan berisi tanggal perawatan, kapal, jenis pekerjaan,
  biaya, dan keterangan opsional. Tanggal tidak boleh melewati hari ini karena
  catatan mewakili biaya yang sudah terjadi.
- Catatan dapat ditautkan ke trip yang memiliki kendala. Tombol "Catat
  perawatan" pada detail pelayaran membawa kapal dan trip sumber ke form, dan
  service memastikan trip sumber berasal dari kapal yang dipilih.
- Catatan perawatan dapat dikoreksi, tetapi tidak dihapus permanen. Setiap
  pembuatan dan perubahan dicatat sebagai `maintenance.create` dan
  `maintenance.update` pada `audit_logs`.
- Mencatat riwayat perawatan tidak otomatis mengubah status operasional kapal.
  Status `aktif`/`perawatan` tetap dikelola dari menu Kapal agar tidak
  bertentangan dengan ketersediaan kapal untuk pelayaran.

## Dasbor dan laporan

- `/owner` menampilkan ringkasan 30 hari terakhir: penumpang, estimasi
  pendapatan, total biaya, estimasi laba bersih, tren harian, komposisi biaya,
  dan performa kapal. Tautan status operasional mengarah ke antrean verifikasi
  atau halaman pelayaran. Tombol "Lihat prediksi" menuju perencanaan tujuh hari
  ke depan.
- `/owner/reports` menyediakan filter tanggal inklusif dan kapal, preset 7 hari,
  30 hari, bulan ini, dan bulan lalu, ringkasan KPI, grafik Recharts, rincian per
  kapal, rincian pelayaran, serta catatan perawatan pada periode tersebut.
- Kedua halaman hanya menghitung trip berstatus `terverifikasi`. Trip yang masih
  menunggu atau dikembalikan ditampilkan sebagai peringatan agar Owner tahu ada
  data yang belum masuk laporan.
- Pendapatan dan laba bersih diberi label estimasi karena berasal dari tarif
  rute saat laporan ABK disimpan. Biaya BBM dan biaya lain hanya menghitung
  pengeluaran aktif; perawatan dihitung pada tanggal catatannya.
- Biaya perawatan masuk total biaya dan laba per kapal, tetapi tidak
  dialokasikan ke baris pelayaran. Hal ini menjaga agar satu catatan perawatan
  tidak terhitung ganda ketika ditautkan ke trip.
- Agregasi laporan berada di `src/features/reports/rules.ts` dan dapat diuji
  tanpa database. Data dibaca di server, sedangkan Recharts hanya menerima data
  siap tampil dari komponen client.
- Fase ini tidak menambah tabel atau migrasi baru; laporan memakai data
  pelayaran, pengeluaran, pendapatan, dan perawatan yang sudah ada.

## Prediksi

- `/owner/predictions` menampilkan perkiraan penumpang dan BBM untuk tujuh hari
  ke depan, dimulai besok, beserta estimasi pendapatan dari tarif rute saat ini.
- Model memakai rata-rata tertimbang per kombinasi jadwal dan hari dalam minggu.
  Data terbaru lebih berpengaruh dengan bobot berkurang setengah setiap 14 hari.
  Bila kombinasi jadwal–hari belum cukup, model memakai rata-rata jadwal, hari,
  lalu seluruh riwayat sebagai cadangan.
- Hanya trip `terverifikasi` dalam 180 hari terakhir yang menjadi dasar prediksi.
  Prediksi tidak memakai library machine learning dan berada di balik interface
  `ForecastModel` agar metode dapat diganti tanpa mengubah halaman. Model belum
  memperhitungkan hari libur, cuaca, atau lonjakan permintaan khusus.
- Prediksi dibuat otomatis saat halaman dibuka, tanpa cron. Baris untuk tanggal
  yang masih di masa depan diperbarui pada kunjungan berikutnya, lalu dibiarkan
  tetap setelah tanggal tersebut lewat agar dapat dibandingkan dengan aktual.
- Prediksi lampau dalam 30 hari terakhir dibandingkan dengan penumpang aktual
  trip terverifikasi. Halaman menampilkan MAE, MAPE, dan rincian selisih.
- Prediksi BBM kosong bila belum ada riwayat BBM. Prediksi penumpang tidak
  dipotong ke kapasitas kapal; bila melebihi kapasitas, baris diberi peringatan.
  Pengaturan kapal dan pelayaran tetap menjadi keputusan Owner.
- Tabel `predictions` sudah ada sejak migrasi awal. Fase ini tidak menambah
  schema atau migrasi baru. Prediksi yang seluruhnya berasal dari data dummy
  ikut ditandai `is_dummy` agar terhapus oleh `npm run db:clean:dummy`.

## Struktur folder

```
speedboat-internal/
├── src/
│   ├── app/                 # route, layout, halaman App Router
│   ├── components/
│   │   ├── ui/              # komponen shadcn/ui
│   │   ├── layout/          # sidebar, header, navigasi bawah
│   │   └── shared/          # komponen lintas fitur
│   ├── features/            # fitur terpisah (service, schema, UI)
│   ├── hooks/               # hook client
│   ├── lib/                 # utilitas murni (format, tanggal, konstanta)
│   └── server/              # kode khusus server (db, auth, audit)
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed*.ts             # seed master, dummy, dan pembersih dummy
├── scripts/
│   └── local-db.ts          # PostgreSQL lokal development
├── tests/
│   ├── unit/                # Vitest
│   └── e2e/                 # Playwright
├── storage/receipts/        # foto nota, di luar public
├── docs/
│   └── DECISIONS.md
├── .env.example
└── .pgdata/                 # data PostgreSQL lokal, diabaikan Git
```

Aturan arsitektur:

- Logika bisnis berada di lapisan service, bukan di komponen UI.
- Pemeriksaan role dan kepemilikan dilakukan di server.
- Komponen client tidak mengimpor Prisma.
- Data operasional tidak dihapus permanen; gunakan status/nonaktif.
- Data dummy hanya dihapus lewat `npm run db:clean:dummy`.

## Data seed

Seed master membuat:

- 8 akun development: 2 owner, 2 sopir, 4 ABK.
- 4 kapal; kapal 04 berstatus `perawatan`.
- 2 rute pulang-pergi dengan tarif sementara Rp 100.000.
- 4 jadwal: voyage 1 pukul 06:00/12:00, voyage 2 pukul 08:00/15:00.

Seed dummy membuat data 56 hari terakhir (sampai kemarin): 112 pelayaran,
224 trip, 293 pengeluaran, 223 pendapatan, dan 10 catatan perawatan. Pola
penumpang membedakan hari kerja/akhir pekan dan jadwal 06:00/08:00. Semua baris
operasional dummy memiliki `is_dummy = true`.

### Akun development

| Username | Password | Role  |
| -------- | -------- | ----- |
| owner1   | owner123 | Owner |
| owner2   | owner123 | Owner |
| sopir1   | sopir123 | Sopir |
| sopir2   | sopir123 | Sopir |
| abk1     | abk123   | ABK   |
| abk2     | abk123   | ABK   |
| abk3     | abk123   | ABK   |
| abk4     | abk123   | ABK   |

Password tersebut **hanya untuk development**. Ganti sebelum dipakai di
lingkungan nyata.

## Role

| Role  | Ringkasan akses                                                                    |
| ----- | ---------------------------------------------------------------------------------- |
| Owner | Akses penuh, kelola user dan master data, verifikasi, perawatan, laporan, prediksi |
| Sopir | Hanya pelayaran yang ditugaskan; isi jam dan kendala                               |
| ABK   | Hanya pelayaran yang ditugaskan; isi penumpang dan pengeluaran                     |

Pemeriksaan akses wajib dilakukan di server, bukan hanya menyembunyikan menu.
Hanya ABK dengan `is_recorder = true` pada pelayaran tersebut yang boleh
menginput data penumpang dan pengeluaran.

## Fase

| Fase | Cakupan                     | Status  |
| ---- | --------------------------- | ------- |
| 0    | Fondasi proyek              | Selesai |
| 1    | Database dan seed           | Selesai |
| 2    | Autentikasi dan role        | Selesai |
| 3    | Master data                 | Selesai |
| 4    | Pelayaran dan trip          | Selesai |
| 5    | Pengeluaran dan foto nota   | Selesai |
| 6    | Verifikasi                  | Selesai |
| 7    | Perawatan                   | Selesai |
| 8    | Dashboard dan laporan       | Selesai |
| 9    | Prediksi                    | Selesai |
| 10   | Pengerasan dan serah terima | Selesai |

Setiap fase berhenti untuk konfirmasi sebelum fase berikutnya.

## Keamanan

- Semua input divalidasi dengan Zod di klien dan server.
- Akses data diperiksa berdasarkan role dan kepemilikan.
- Password di-hash dengan bcrypt; tidak pernah disimpan dalam teks biasa.
- Rahasia hanya di `.env`; `.env.example` tidak berisi nilai asli.
- Upload dibatasi tipe dan ukuran, disimpan di luar `public/`.
- Aksi penting dicatat ke `audit_logs`, termasuk verifikasi, pengembalian,
  pembatalan trip, dan perubahan catatan perawatan.
- Foto nota divalidasi dari signature berkas, disimpan dengan nama acak di luar
  `public/`, dan hanya disajikan lewat route yang memeriksa sesi serta
  kepemilikan pelayaran.
- Login rate limiting diterapkan pada Fase 2; penyimpanan masih in-memory.
- Sesi bertanda tangan memakai `AUTH_SECRET`; role diperiksa ulang di server.
- Semua respons mendapat header `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`, COOP, dan CORP. HSTS aktif saat
  `NODE_ENV=production`.
- Halaman aplikasi memakai CSP ber-nonce per permintaan melalui `src/proxy.ts`.
  Script inline lain tidak diizinkan; gaya inline masih diizinkan untuk React,
  Recharts, dan Tailwind.
- Halaman `/owner`, `/sopir`, `/abk`, dan `/login` mengirim
  `Cache-Control: private, no-store`.
- Backup database dan prosedur restore didokumentasikan di
  [`docs/OPERATIONS.md`](docs/OPERATIONS.md); restore memerlukan konfirmasi
  eksplisit dan menghapus objek database saat ini.
- `GET /api/health` hanya memeriksa koneksi database dan tidak memuat data
  operasional.

## Catatan Prisma

Prisma 6.19.3 masih memakai konfigurasi seed di `package.json`, sehingga CLI
menampilkan peringatan deprecation untuk Prisma 7. Ada advisory keamanan
dev-only pada rantai dependensi CLI; lihat D-016 di
[`docs/DECISIONS.md`](docs/DECISIONS.md). Fase 10 meninjau ulang temuan ini dan
memutuskan tetap memakai Prisma 6.19.3; upgrade ke Prisma 7 dikerjakan terpisah
karena memerlukan driver adapter dan pengujian migrasi penuh.

## Lisensi

Internal — belum ditentukan.
