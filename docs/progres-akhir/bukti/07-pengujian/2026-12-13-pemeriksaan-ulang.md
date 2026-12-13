# Pemeriksaan ulang kesesuaian — 13 Desember 2026

**Tujuan:** mencatat eksekusi ulang pemeriksaan teknis yang dipakai untuk
menaikkan status butir pada
[`../../12-checklist-kesesuaian.md`](../../12-checklist-kesesuaian.md), sekaligus
mencatat koreksi angka yang ditemukan saat membaca ulang panduan.

**Lingkungan:** Windows, Node.js sesuai `.nvmrc`, PostgreSQL lokal
(`npm run db:local`), server pengembangan Next.js 16.5.1 pada
`http://127.0.0.1:3000`.

## 1. `npm run check`

Perintah: `npm run check` (lint → typecheck → unit/integration test).

```text
> speedboat-internal@0.1.0 lint
> eslint .

> speedboat-internal@0.1.0 typecheck
> next typegen && tsc --noEmit
✓ Types generated successfully

> speedboat-internal@0.1.0 test
> vitest run

 Test Files  27 passed (27)
      Tests  150 passed (150)
   Duration  2.35s
```

Hasil: **lulus tanpa error**. Jumlah ini sama dengan catatan
`2026-12-12-npm-check.md`; tidak ada tes yang bertambah atau hilang.

## 2. E2E proyek `mobile-chromium`

Perintah: `npm run test:e2e -- --project=mobile-chromium`

```text
Running 38 tests using 1 worker
...
  38 passed (3.1m)
```

Proyek memakai perangkat `Pixel 7` (lebar 412 px) dari `playwright.config.ts`.
Seluruh 38 skenario lulus, termasuk alur owner, sopir, ABK, verifikasi,
perawatan, prediksi, laporan, dan pengamanan sesi.

Bukti ini menaikkan S8-28 menjadi `Selesai`. Bukti E2E desktop 38/38 sudah ada
pada `2026-12-12-e2e-produksi.md`.

## 3. Pemeriksaan luapan horizontal pada 360×800

E2E `mobile-chromium` memakai 412 px, sedangkan panduan meminta aplikasi tetap
dapat dipakai pada ponsel kecil. Karena itu dilakukan pengukuran terpisah pada
viewport 360×800.

Metode: Playwright (Chromium headless) membuka setiap halaman setelah login
sesuai peran, menunggu `networkidle`, lalu menghitung
`document.documentElement.scrollWidth - clientWidth`. Nilai ≤ 1 px dianggap
tidak ada luapan.

| Peran | Halaman yang diukur                                                                                                                                                                     | Hasil       |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Owner | `/owner`, `/owner/voyages`, `/owner/verifications`, `/owner/reports`, `/owner/predictions`, `/owner/maintenance`, `/owner/vessels`, `/owner/routes`, `/owner/schedules`, `/owner/users` | 10/10, 0 px |
| Sopir | `/sopir`, `/sopir/voyages/<id>`                                                                                                                                                         | 2/2, 0 px   |
| ABK   | `/abk`, `/abk/voyages/<id>`                                                                                                                                                             | 2/2, 0 px   |

Total **14/14 halaman tanpa luapan horizontal**. Lima halaman owner
(`predictions`, `vessels`, `routes`, `schedules`, `users`) memang memiliki tabel
dengan lebar minimum 680–920 px; tabel tersebut berada di dalam kontainer
bergulir sehingga halaman tetap tidak melebar.

Skrip pengukuran (disimpan di sini sebagai catatan, bukan bagian aplikasi):

```js
import { chromium } from 'playwright';

const base = process.env.APP_URL ?? 'http://127.0.0.1:3000';
const viewport = { width: 360, height: 800 };

const plans = [
  {
    user: process.env.OWNER_USER,
    password: process.env.OWNER_PASSWORD,
    home: /\/owner$/,
    pages: [
      '/owner',
      '/owner/voyages',
      '/owner/verifications',
      '/owner/reports',
      '/owner/predictions',
      '/owner/maintenance',
      '/owner/vessels',
      '/owner/routes',
      '/owner/schedules',
      '/owner/users',
    ],
  },
  {
    user: process.env.SOPIR_USER,
    password: process.env.SOPIR_PASSWORD,
    home: /\/sopir$/,
    pages: ['/sopir'],
    detail: '/sopir/voyages/',
  },
  {
    user: process.env.ABK_USER,
    password: process.env.ABK_PASSWORD,
    home: /\/abk$/,
    pages: ['/abk'],
    detail: '/abk/voyages/',
  },
];

const browser = await chromium.launch();

for (const plan of plans) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.goto(`${base}/login`);
  await page.fill('#username', plan.user);
  await page.fill('#password', plan.password);
  await page.click('button[type="submit"]');
  await page.waitForURL(plan.home);

  const pages = [...plan.pages];
  if (plan.detail) {
    const href = await page.locator(`a[href^="${plan.detail}"]`).first().getAttribute('href');
    if (href) pages.push(href.split('?')[0]);
  }

  for (const path of pages) {
    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    console.log(`${overflow <= 1 ? 'OK   ' : 'GAGAL'} ${overflow}px ${path}`);
  }

  await context.close();
}

await browser.close();
```

Kredensial pengujian tidak ditulis di berkas ini; nilai diambil dari variabel
lingkungan. Tidak ada tangkapan layar yang disertakan karena pemeriksaan ini
hanya mengukur geometri halaman.

## 4. TC-30 / KNF-02 — nota hanya untuk pengguna berhak

Sebelumnya checklist menandai TC-30 "belum diuji". Pemeriksaan ulang
menemukan pengujian sudah ada pada `tests/e2e/expenses.spec.ts`:

| Baris        | Pemeriksaan                               | Hasil yang diharapkan |
| ------------ | ----------------------------------------- | --------------------- |
| 254–256      | ABK pencatat meminta `/api/receipts/<id>` | `200`, `image/png`    |
| 261–262      | Owner meminta nota yang sama              | `200`                 |
| 275, 279–281 | ABK lain pada pelayaran yang sama         | `200`                 |
| 293–294      | ABK yang tidak terkait pelayaran          | `404`                 |

Karena skenario ini lulus pada eksekusi E2E di bagian 2, KNF-02 dan TC-30
dinaikkan menjadi `Selesai`.

## 5. Koreksi angka kamus data

§7.3.2 `07-data.md` memuat **12 tabel** (`users`, `vessels`, `routes`,
`schedules`, `voyages`, `voyage_crew`, `trips`, `expenses`, `revenues`,
`maintenance_records`, `predictions`, `audit_logs`), bukan 11 seperti tertulis
pada checklist sebelumnya. S7-11 diperbaiki.

## 6. Batas bukti ini

- Pemeriksaan dijalankan pada server pengembangan, bukan build produksi.
  Bukti E2E produksi terpisah ada pada `2026-12-12-e2e-produksi.md`.
- Luapan horizontal diukur pada Chromium. Safari iOS dan Firefox belum diuji.
- Angka 14/14 berlaku untuk halaman yang dapat dibuka dengan akun uji; halaman
  galat dan halaman cetak tidak diukur.
- Bukti ini tidak menggantikan UAT, SUS, atau pengukuran indikator yang
  memerlukan pengguna mitra.
