# Sistem Manajemen Internal Speedboat Makarti Jaya

Sistem internal untuk operasional, biaya, dan laporan speedboat rute Makarti
Jaya–Palembang. Aplikasi ini **bukan sistem e-tiket**: tidak ada pemesanan,
pembayaran, atau akun penumpang.

Status saat ini: **Fase 0 — Fondasi selesai**.

## Ruang lingkup

- 4 kapal, 2 owner.
- 2 pelayaran per hari; setiap pelayaran adalah paket pulang-pergi.
- Tiga role: Owner, Sopir, dan ABK.
- Pencatatan jam keberangkatan/kedatangan, kendala, penumpang, BBM, pengeluaran,
  foto nota, verifikasi owner, perawatan, laporan, dan prediksi.

## Teknologi

| Lapisan     | Pilihan                              |
| ----------- | ------------------------------------ |
| Framework   | Next.js 16 (App Router), React 19    |
| Bahasa      | TypeScript strict                    |
| UI          | Tailwind CSS v4, shadcn/ui (Radix)   |
| Database    | PostgreSQL + Prisma Migrate (Fase 1) |
| Validasi    | Zod                                  |
| Auth        | Cookie httpOnly + bcrypt (Fase 2)    |
| Grafik      | Recharts (Fase 8)                    |
| Test        | Vitest + Playwright                  |
| Lint/format | ESLint + Prettier                    |

Keputusan teknis lengkap ada di [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Prasyarat

- Node.js **20.9 atau lebih baru** (mesin ini: 24.18.1).
- npm (mesin ini: 11.16.0).
- PostgreSQL 16+ untuk Fase 1 dan seterusnya.
- Git untuk version control.
- Browser Chromium untuk Playwright (unduh manual, lihat bawah).

> Mesin pengembangan saat ini belum memiliki Git, PostgreSQL, Docker, dan
> `psql`. Fase 0 tidak membutuhkannya, tetapi Fase 1 tidak dapat dijalankan
> sebelum PostgreSQL tersedia.

## Menjalankan proyek

```bash
npm install
cp .env.example .env
npm run dev
```

Buka <http://localhost:3000>.

Pada Fase 0 belum ada koneksi database. Variabel `DATABASE_URL` baru dipakai
mulai Fase 1.

## Script

| Perintah               | Fungsi                         |
| ---------------------- | ------------------------------ |
| `npm run dev`          | Menjalankan development server |
| `npm run build`        | Build produksi                 |
| `npm start`            | Menjalankan hasil build        |
| `npm run lint`         | ESLint                         |
| `npm run lint:fix`     | ESLint dengan auto-fix         |
| `npm run format`       | Prettier (menulis)             |
| `npm run format:check` | Prettier (memeriksa)           |
| `npm run typecheck`    | TypeScript tanpa emit          |
| `npm run test`         | Unit test Vitest               |
| `npm run test:watch`   | Vitest mode watch              |
| `npm run test:e2e`     | Playwright                     |
| `npm run check`        | lint + typecheck + unit test   |

Untuk Playwright, unduh browser sekali:

```bash
npx playwright install chromium
```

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
│   ├── lib/                 # utilitas murni (format, konstanta)
│   └── server/              # kode khusus server (db, auth, audit)
├── tests/
│   ├── unit/                # Vitest
│   └── e2e/                 # Playwright
├── storage/receipts/        # foto nota, di luar public
├── docs/
│   └── DECISIONS.md
├── prisma/                  # Fase 1
└── .env.example
```

Aturan arsitektur:

- Logika bisnis berada di lapisan service, bukan di komponen UI.
- Pemeriksaan role dan kepemilikan dilakukan di server.
- Komponen client tidak mengimpor Prisma.
- Data operasional tidak dihapus permanen; gunakan status/nonaktif.

## Role

| Role  | Ringkasan akses                                                |
| ----- | -------------------------------------------------------------- |
| Owner | Akses penuh, kelola user dan master data, verifikasi, laporan  |
| Sopir | Hanya pelayaran yang ditugaskan; isi jam dan kendala           |
| ABK   | Hanya pelayaran yang ditugaskan; isi penumpang dan pengeluaran |

Pemeriksaan akses wajib dilakukan di server, bukan hanya menyembunyikan menu.

## Fase

| Fase | Cakupan                     | Status  |
| ---- | --------------------------- | ------- |
| 0    | Fondasi proyek              | Selesai |
| 1    | Database dan seed           | Belum   |
| 2    | Autentikasi dan role        | Belum   |
| 3    | Master data                 | Belum   |
| 4    | Pelayaran dan trip          | Belum   |
| 5    | Pengeluaran dan foto nota   | Belum   |
| 6    | Verifikasi                  | Belum   |
| 7    | Perawatan                   | Belum   |
| 8    | Dashboard dan laporan       | Belum   |
| 9    | Prediksi                    | Belum   |
| 10   | Pengerasan dan serah terima | Belum   |

Setiap fase berhenti untuk konfirmasi sebelum fase berikutnya.

## Keamanan

- Semua input divalidasi dengan Zod di klien dan server.
- Akses data diperiksa berdasarkan role dan kepemilikan.
- Password tidak pernah disimpan dalam bentuk teks biasa.
- Rahasia hanya di `.env`; `.env.example` tidak berisi nilai asli.
- Upload dibatasi tipe dan ukuran, disimpan di luar `public/`.
- Aksi penting dicatat ke `audit_logs`.
- Backup database dan prosedur restore didokumentasikan pada Fase 10.

## Lisensi

Internal — belum ditentukan.
