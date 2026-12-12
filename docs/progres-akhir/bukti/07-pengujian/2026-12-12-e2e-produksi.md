# Bukti E2E Produksi — 12 Desember 2026

**Lingkungan:** Windows, Node.js 24.18.1, Next.js 16.4.3 (build produksi),
PostgreSQL lokal, Chromium Playwright 1.64.1
**Perintah build:** `npm run build`
**Perintah server:** `npm start`
**Perintah uji:** `npm run test:e2e -- --project=chromium`
**Cakupan:** 38 skenario E2E, 10 spec, 1 worker

## Hasil

```text
38 passed (1.0m)
```

Seluruh skenario pada `tests/e2e` lulus:

| Spec                   | Skenario | Hasil     |
| ---------------------- | -------- | --------- |
| `auth.spec.ts`         | 5        | Lulus     |
| `expenses.spec.ts`     | 6        | Lulus     |
| `foundation.spec.ts`   | 1        | Lulus     |
| `hardening.spec.ts`    | 4        | Lulus     |
| `maintenance.spec.ts`  | 3        | Lulus     |
| `master-data.spec.ts`  | 4        | Lulus     |
| `predictions.spec.ts`  | 2        | Lulus     |
| `reports.spec.ts`      | 4        | Lulus     |
| `verification.spec.ts` | 6        | Lulus     |
| `voyages.spec.ts`      | 3        | Lulus     |
| **Total**              | **38**   | **Lulus** |

## Catatan penting

- Uji pertama dijalankan pada `npm run dev`. Hasilnya **37 lulus, 1 gagal**:
  tombol `Keluar` pada `auth.spec.ts` tertutup `<nextjs-portal>` (indikator
  Next.js Dev Tools), bukan karena logika aplikasi. Halaman owner sendiri
  tampil normal tanpa error.
- Uji ulang pada build produksi (`npm run build` lalu `npm start`) menghasilkan
  **38/38 lulus** karena overlay dev tidak ada. Ini adalah bukti yang dipakai
  untuk Section 8.7.
- Proyek Playwright juga memiliki `mobile-chromium`; bukti ini hanya menjalankan
  proyek `chromium`. Skenario mobile perlu dijalankan terpisah bila dosen
  meminta bukti responsivitas otomatis.
- Build Next.js sempat berhenti sekali karena pengingat upgrade keamanan
  Next.js; perintah yang sama diulang dan build selesai. Pengingat ini bukan
  kegagalan kode.

## Cara mengulang

```bash
npm run db:local          # terminal 1
npm run build             # terminal 2
npm start                 # terminal 2
npm run test:e2e -- --project=chromium
```

Simpan log terminal dan tangkapan layar bersama berkas ini.
