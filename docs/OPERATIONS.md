# Operasional dan Pemeliharaan

Panduan ini untuk pengelola teknis sistem setelah serah terima. Isinya mencakup
konfigurasi produksi, rilis, backup dan restore, pemantauan, serta penanganan
masalah umum.

## 1. Ringkasan runtime

| Komponen   | Keterangan                                                                |
| ---------- | ------------------------------------------------------------------------- |
| Aplikasi   | Next.js 16 App Router, Node.js 20.9 atau lebih baru                       |
| Database   | PostgreSQL 16 melalui Prisma Migrate                                      |
| Foto nota  | Berkas di `UPLOAD_DIR`, di luar `public/`, disajikan lewat route ber-sesi |
| Sesi       | Cookie `httpOnly` bertanda tangan HMAC, berlaku tujuh hari                |
| Pemantauan | `GET /api/health` (200 sehat, 503 bila database tidak terjangkau)         |
| Proses     | Satu instance Node; rate limit login disimpan di memori proses            |

Sistem ini internal. Jangan membukanya untuk publik tanpa pembatasan akses
jaringan, dan jangan menambahkan fitur pemesanan penumpang.

## 2. Variabel lingkungan

| Variabel             | Wajib   | Keterangan                                                   |
| -------------------- | ------- | ------------------------------------------------------------ |
| `DATABASE_URL`       | Ya      | Koneksi PostgreSQL produksi                                  |
| `AUTH_SECRET`        | Ya      | Minimal 32 karakter acak; dipakai menandatangani cookie sesi |
| `NODE_ENV`           | Ya      | `production` pada server produksi                            |
| `UPLOAD_DIR`         | Tidak   | Folder foto nota; default `./storage/receipts`               |
| `MAX_UPLOAD_SIZE_MB` | Tidak   | Batas ukuran foto nota; default 5, jaga di bawah 9           |
| `APP_URL`            | Tidak   | Hanya dipakai Playwright sebagai base URL pengujian          |
| `PG_BIN_DIR`         | Tidak   | Folder `pg_dump`/`pg_restore` bila tidak ada di `PATH`       |
| `BACKUP_DIR`         | Tidak   | Folder keluaran `npm run db:backup`; default `./backups`     |
| `CONFIRM_RESTORE`    | Restore | Harus bernilai `yes` untuk menjalankan restore               |

Catatan:

- `AUTH_SECRET` yang diganti membuat semua sesi lama tidak berlaku. Lakukan
  saat jam sepi dan beri tahu staf.
- Folder `UPLOAD_DIR` harus persisten, dapat ditulis proses aplikasi, dan tidak
  boleh disajikan langsung oleh web server.
- Jangan memakai akun atau password contoh dari seed development di produksi.

## 3. Deploy pertama

1. Siapkan PostgreSQL 16, database, dan user khusus aplikasi.
2. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`,
   `AUTH_SECRET`, dan `NODE_ENV=production`.
3. Pasang dependensi dengan `npm ci`.
4. Terapkan skema: `npx prisma migrate deploy`.
5. Isi master data awal: `npm run db:seed`. **Jangan** menjalankan
   `npm run db:seed:dummy` di produksi.
6. Bangun aplikasi: `npm run build`.
7. Jalankan `npm start` di belakang reverse proxy HTTPS.
8. Periksa `GET /api/health` dan login Owner.
9. Ganti password akun contoh, lalu nonaktifkan akun yang tidak dipakai.

Jangan memakai cluster `embedded-postgres` untuk produksi.

## 4. Rilis pembaruan

1. Buat backup database dan salin folder foto nota.
2. Hentikan proses aplikasi.
3. Perbarui kode dan jalankan `npm ci`.
4. Jalankan `npx prisma migrate deploy`.
5. Jalankan `npm run build`.
6. Jalankan `npm start`, lalu periksa `/api/health` dan halaman utama tiap role.
7. Bila gagal, kembalikan kode dan pulihkan backup sesuai bagian 6.

## 5. Backup

Yang harus dicadangkan:

- Database, memakai `npm run db:backup`. Skrip memanggil `pg_dump` format custom
  ke `BACKUP_DIR` dengan nama `speedboat-YYYYMMDD_HHMMSS.dump`.
- Folder `UPLOAD_DIR`, karena nama berkas foto nota disimpan di database.
  Salin dengan alat yang menjaga nama berkas, misalnya `robocopy` di Windows
  atau `rsync` di Linux.

Prasyarat `pg_dump`: pasang PostgreSQL client tools 16 dan pastikan `pg_dump`
ada di `PATH`, atau set `PG_BIN_DIR` (Windows:
`C:\Program Files\PostgreSQL\16\bin`).

Jadwal yang disarankan:

- Harian setelah input operasional terakhir, simpan 30 hari terakhir.
- Bulanan, simpan 12 bulan.
- Salinan di lokasi terpisah dari server aplikasi, terenkripsi.
- Uji restore ke database uji minimal setiap tiga bulan.

Periksa hasil backup dengan `pg_restore --list <berkas.dump>`; berkas harus
memuat tabel `voyages`, `trips`, `expenses`, dan `audit_logs`.

## 6. Restore

Restore menghapus objek database saat ini lalu membuatnya ulang dari dump.
Lakukan hanya saat aplikasi dihentikan dan backup terbaru sudah tersedia.

1. Hentikan proses aplikasi.
2. Buat backup kondisi saat ini.
3. Uji dulu di database terpisah bila memungkinkan.
4. Jalankan:

   ```powershell
   $env:CONFIRM_RESTORE = "yes"
   npm run db:restore -- backups/speedboat-20261027_083000.dump
   Remove-Item Env:\CONFIRM_RESTORE
   ```

5. Pulihkan juga folder foto nota yang sesuai dengan periode dump.
6. Periksa jumlah data penting:

   ```sql
   SELECT count(*) FROM voyages;
   SELECT count(*) FROM trips WHERE status = 'terverifikasi';
   SELECT count(*) FROM expenses;
   ```

7. Jalankan aplikasi, periksa `/api/health`, lalu buka satu pelayaran dan satu
   foto nota.
8. Jalankan `npx prisma migrate status` untuk memastikan skema sesuai.

Untuk simulasi tanpa menyentuh database, gunakan
`npm run db:restore -- <berkas.dump> --dry-run`.

## 7. Pemantauan

- Pantau `GET /api/health` setiap beberapa menit. Respons 503 berarti aplikasi
  hidup tetapi database tidak terjangkau.
- Pantau ruang disk untuk `UPLOAD_DIR`, `BACKUP_DIR`, dan log. Foto nota tidak
  pernah dihapus otomatis.
- Periksa log proses untuk error `Failed to write audit log` atau kegagalan
  koneksi database.
- Halaman Owner menandai trip `menunggu`/`dikembalikan` agar antrean verifikasi
  tidak menumpuk.

## 8. Keamanan operasional

- Jalankan aplikasi hanya di belakang HTTPS. Cookie sesi memakai `secure` saat
  `NODE_ENV=production`.
- Pastikan `X-Forwarded-For` hanya diisi oleh reverse proxy tepercaya karena
  rate limit login memakai alamat pertama pada header tersebut.
- Batasi akses jaringan ke aplikasi dan database; jangan ekspos port PostgreSQL.
- Ganti `AUTH_SECRET` secara berkala dan setelah pergantian pengelola.
- Nonaktifkan akun yang tidak dipakai; jangan menghapus data operasional.
- Rate limit login disimpan di memori. Bila aplikasi dijalankan lebih dari satu
  instance, pindahkan penghitung ke penyimpanan bersama sebelum menambah
  instance.
- Batasi izin baca folder foto nota dan backup hanya untuk proses aplikasi dan
  pengelola.
- Periksa `audit_logs` untuk tindakan verifikasi, pengembalian, perubahan
  master data, dan login:

  ```sql
  SELECT created_at, user_id, action, entity, entity_id
  FROM audit_logs
  ORDER BY created_at DESC
  LIMIT 50;
  ```

- Jalankan `npm audit` secara berkala. Temuan dev-only pada rantai CLI Prisma
  dicatat di D-016; jangan menjalankan CLI Prisma terhadap konfigurasi yang
  tidak tepercaya.

## 9. Penanganan masalah

| Gejala                            | Pemeriksaan dan tindakan                                               |
| --------------------------------- | ---------------------------------------------------------------------- |
| `/api/health` 503                 | Periksa PostgreSQL, `DATABASE_URL`, dan kredensial                     |
| Semua pengguna terlempar ke login | `AUTH_SECRET` berubah atau cookie kedaluwarsa; minta login ulang       |
| Login selalu ditolak sementara    | Rate limit 15 menit; tunggu atau restart proses (penghitung in-memory) |
| Foto nota 404                     | Berkas tidak ada di `UPLOAD_DIR` atau pengguna bukan pemilik pelayaran |
| Foto nota gagal diunggah          | Periksa tipe/ukuran berkas dan `MAX_UPLOAD_SIZE_MB`                    |
| `pg_dump: command not found`      | Pasang client tools 16 atau set `PG_BIN_DIR`                           |
| Migrasi gagal                     | Periksa `npx prisma migrate status`, backup, dan log migrasi           |
| Halaman kosong setelah upgrade    | Periksa build, cache, dan log server; jalankan `npm run build` ulang   |

## 10. Serah terima

Checklist penerimaan, cakupan, dan batasan yang diketahui ada di
[`HANDOVER.md`](HANDOVER.md).
