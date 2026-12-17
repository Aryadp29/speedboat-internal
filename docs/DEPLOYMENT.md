# Deployment Guide: Vercel + Neon

Panduan deployment aplikasi Speedboat Internal ke Vercel dengan database Neon PostgreSQL.

## Status Deployment

| Komponen     | Keterangan                                                                                           |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| Aplikasi     | Vercel (project `speedboat-internal`, GitHub `Aryadp29/speedboat-internal`)                          |
| Database     | Neon PostgreSQL via Vercel Marketplace (resource `speedboat-db`, region Singapore `sin1`, plan Free) |
| URL Produksi | https://speedboat-internal.vercel.app                                                                |
| Foto nota    | Disimpan di tabel `receipt_files` pada database (`RECEIPT_STORAGE=database`)                         |
| Akun demo    | `owner1` / `owner123`, `sopir1` / `sopir123`, `abk1` / `abk123`                                      |

## Arsitektur

- **Vercel** menjalankan Next.js 16 (App Router, Server Actions, Route Handlers). Region function diset ke **Singapore (`sin1`)** lewat `vercel.json` agar dekat dengan Neon (`ap-southeast-1`) dan pengguna Indonesia.
- **Neon** menyediakan PostgreSQL serverless; koneksi pooled (`DATABASE_URL`) dipakai aplikasi, koneksi langsung (`DATABASE_URL_UNPOOLED`) untuk migrasi.
- Vercel Marketplace mendaftarkan database dan otomatis mengisi semua env `DATABASE_URL` dkk ke Production, Preview, dan Development.
- Karena filesystem Vercel read-only, foto nota tidak ditulis ke disk. Saat `RECEIPT_STORAGE=database`, `src/features/expenses/receipts.ts` menyimpan/membaca/menghapus bytes file di tabel `receipt_files` (menjadi fallback `receiptPhotoPath` seperti biasa). Di lokal (default) tetap memakai `UPLOAD_DIR`.

## Environment Variables di Vercel

| Nama                    | Nilai                                   | Environment                      | Catatan                                         |
| ----------------------- | --------------------------------------- | -------------------------------- | ----------------------------------------------- |
| `DATABASE_URL`          | connection string Neon (pooled)         | Production, Preview, Development | Diisi otomatis oleh integrasi Neon              |
| `DATABASE_URL_UNPOOLED` | connection string Neon (direct)         | Production, Preview, Development | Diisi otomatis; dipakai `prisma migrate deploy` |
| `AUTH_SECRET`           | random minimal 32 karakter              | Production, Preview, Development | Wajib untuk cookie sesi                         |
| `APP_URL`               | `https://speedboat-internal.vercel.app` | Production, Preview, Development | Basis URL aplikasi                              |
| `RECEIPT_STORAGE`       | `database`                              | Production, Preview, Development | Menyimpan foto nota di PostgreSQL               |
| `MAX_UPLOAD_SIZE_MB`    | `5` (default kode)                      | opsional                         | Batas unggah nota                               |

Melihat daftar env:

```bash
vercel env ls
```

Menarik env Development ke lokal (hati-hati: menimpa `.env.local` dan mengarahkan dev lokal ke Neon):

```bash
vercel env pull .env.local --environment=development --yes
```

## Langkah Setup dari Awal (referensi)

1. **Link project & buat project Vercel**

   ```bash
   npm install -g vercel
   vercel login
   vercel link --yes --project speedboat-internal
   ```

2. **Provisioning Neon lewat Vercel Marketplace**

   ```bash
   vercel integration accept-terms neon --yes
   vercel install neon --name speedboat-db --billing-plan free_v3 --meta region=sin1 --meta auth=false --meta realtime=false
   ```

   Perintah ini membuat database Neon dan menyambungkannya ke project (semua environment), lalu menarik env ke `.env.local`.

3. **Tambahkan env aplikasi**

   ```bash
   vercel env add AUTH_SECRET -e production -e preview -e development --value "<random-32+-chars>" --yes
   vercel env add APP_URL -e production -e preview -e development --value "https://speedboat-internal.vercel.app" --yes
   vercel env add RECEIPT_STORAGE -e production -e preview -e development --value "database" --no-sensitive --yes
   ```

4. **Jalankan migrasi ke Neon** (pakai koneksi unpooled dari env Development/Production)

   ```powershell
   $line = (Get-Content .env.local | Where-Object { $_ -match '^DATABASE_URL_UNPOOLED=' } | Select-Object -First 1) -replace '^DATABASE_URL_UNPOOLED=', '' -replace '^"|"$', ''
   $env:DATABASE_URL = $line
   npx prisma migrate deploy
   ```

5. **Seed data master & data demo**

   ```powershell
   npx prisma db seed          # user, kapal, rute, jadwal
   npm run db:seed:dummy       # opsional: 55 hari riwayat pelayaran/trip/pengeluaran
   ```

   Untuk mode database, nota dummy (`dummy-receipt.svg`) ikut disimpan ke tabel `receipt_files`.

6. **Deploy**

   - Push ke branch `main` → Vercel otomatis build & deploy production.
   - Atau deploy langsung dari lokal: `vercel --prod`.

   Build script `npm run build` menjalankan `prisma generate && next build`.

## Verifikasi Setelah Deploy

- [ ] `GET https://speedboat-internal.vercel.app/api/health` mengembalikan 200.
- [ ] Login `owner1` / `owner123` → dashboard `/owner` tampil.
- [ ] Login `sopir1` / `sopir123` → halaman `/sopir` tampil.
- [ ] Login `abk1` / `abk123` → halaman `/abk` tampil.
- [ ] Owner `/owner/voyages` → generate pelayaran hari ini, tugaskan kru.
- [ ] Sopir/ABK mengisi laporan; unggah foto nota → tampil di `/api/receipts/[id]`.
- [ ] Owner verifikasi trip → toast "Berhasil terverifikasi" dan data terkunci.
- [ ] Owner `/owner/predictions` menampilkan prediksi (dihitung saat halaman dibuka; tidak butuh cron).
- [ ] Cek dari HP (WiFi/data seluler).

## Maintenance

### Update kode

```bash
git add .
git commit -m "feat: ..."
git push origin main      # Vercel otomatis deploy production
```

### Migrasi baru

Buat migrasi di lokal (`npx prisma migrate dev --name ...`), commit folder `prisma/migrations`, lalu jalankan `npx prisma migrate deploy` dengan `DATABASE_URL` Neon (unpooled) sebelum/sesudah push.

### Backup database

- Neon Dashboard → Branches / Backups (retensi bawaan plan Free).
- Atau dump manual: `pg_dump` dengan connection string Neon.

### Mengosongkan data dummy

```powershell
$env:DATABASE_URL = "<DATABASE_URL_UNPOOLED Neon>"
$env:RECEIPT_STORAGE = "database"
npm run db:clean:dummy
```

## Troubleshooting

| Gejala                          | Penyebab & Solusi                                                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Halaman 500 setelah deploy      | Cek Function Logs di Vercel; pastikan migrasi sudah dijalankan ke Neon (`npx prisma migrate deploy`) dan `DATABASE_URL` ada untuk Production. |
| Login gagal / error AUTH_SECRET | Pastikan `AUTH_SECRET` minimal 32 karakter terpasang di environment yang dipakai, lalu redeploy.                                              |
| Foto nota gagal diunggah        | Pastikan `RECEIPT_STORAGE=database` ada di env Vercel dan migrasi `receipt_files` sudah diterapkan.                                           |
| Perubahan env tidak berefek     | Env hanya dibaca saat build/start; redeploy (`vercel --prod` atau push commit).                                                               |
| Prediksi kosong                 | Butuh minimal 30 hari data trip terverifikasi; jalankan `npm run db:seed:dummy` untuk demo.                                                   |

## Catatan Lokal

- `.env` dipakai untuk pengembangan lokal (database embedded `npm run db:local`, `UPLOAD_DIR`, dll).
- `.env.vercel.local` (tidak di-commit) menyimpan salinan env hasil `vercel env pull`; **jangan** dipakai untuk E2E lokal karena menunjuk database Neon produksi.
- Jangan jalankan E2E (`npm run test:e2e`) saat `.env.local` berisi `DATABASE_URL` Neon, karena test mengubah data.
