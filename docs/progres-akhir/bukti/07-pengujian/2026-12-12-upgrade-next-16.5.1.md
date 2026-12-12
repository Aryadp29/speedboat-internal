# Bukti Upgrade Keamanan Next.js 16.4.3 → 16.5.1 — 12 Desember 2026

**Lingkungan:** Windows, Node.js 24.18.1, npm 11.16.0, Next.js 16.5.1,
React 19.3.0, Prisma 6.19.3
**Perintah kunci:** `npm install next@16.5.1 eslint-config-next@16.5.1`,
`npx next typegen`, `npm run check`, `npm run build`, `npm start`,
`npm run test:e2e -- --project=chromium`

## 1. Alasan upgrade

`npm audit` melaporkan paket `next` 16.4.3 terkena beberapa advisory
**moderate** dengan rentang `16.0.0 - 16.4.4`. Perbaikan tersedia pada
**16.5.1** dan masih dalam major yang sama (16.x), sehingga tidak memerlukan
migrasi besar.

Contoh advisory yang relevan:

- `GHSA-mfr8-8qww-v76h` — information disclosure lintas root params pada
  `use cache`.
- `GHSA-7qx7-33qx-rqx2` — bypass penolakan SVG pada image optimization.
- `GHSA-f3mh-rxg3-f5g2` — paparan cookie HttpOnly lewat header respons
  internal pada route Edge runtime.
- `GHSA-pc58-hwjq-p385` — response injection/disclosure lintas klien pada
  aplikasi self-hosted.

Proyek tidak memakai semua fitur tersebut, tetapi patch tetap diterapkan karena
biayanya rendah dan tidak mengubah API aplikasi.

## 2. Cara kerja yang dipakai

1. Working tree yang berisi Progres Akhir dan perbaikan A-04/A-06 di-commit
   sebagai checkpoint lokal (`957c38b`).
2. Worktree terpisah dibuat dengan branch
   `chore/next-16.5.1-security`.
3. Dependency di-upgrade di worktree, lalu diuji penuh.
4. Setelah lulus, branch di-fast-forward ke `master` (`c850962`).
5. `npm install` di checkout utama menyelaraskan `node_modules`.

Commit checkpoint dan commit upgrade bersifat lokal; belum ada remote atau push.

## 3. Perubahan dependency

| Paket                | Sebelum | Sesudah    |
| -------------------- | ------- | ---------- |
| `next`               | 16.4.3  | **16.5.1** |
| `eslint-config-next` | 16.4.3  | **16.5.1** |

`package.json` juga mendapat blok `allowScripts` dari kebijakan npm 11.16.0.
Blok ini menyetujui install script untuk paket yang memang dibutuhkan:
`@embedded-postgres/windows-x64`, `@prisma/client`, `@prisma/engines`,
`esbuild`, `prisma`, dan `unrs-resolver`. Tanpa persetujuan ini, instalasi baru
melewati `postinstall` Prisma/esbuild dan aplikasi tidak dapat dijalankan.

## 4. Hasil verifikasi

### 4.1 Audit Next.js

```text
next@16.5.1
next: tidak ada advisory
```

Sisa advisory `npm audit` berasal dari rantai Prisma 6 dan tooling dev
(`cross-spawn` melalui `eslint`/`shadcn`). Perbaikannya memerlukan Prisma 7
(major) atau perubahan tooling, sehingga **tidak** dijalankan pada tahap ini.

### 4.2 Type generation

Worktree baru tidak memiliki `.next/types`, sehingga `tsc --noEmit` gagal pada
`LayoutProps<'/'>` sebelum type generation. Ini bukan regresi 16.5.1; tipe
memang dihasilkan oleh Next.js. Perintah yang dijalankan:

```bash
npx next typegen
```

Hasil:

```text
Generating route types...
✓ Types generated successfully
```

Di checkout utama, `.next/types` sudah ada dari build sebelumnya. Type
generation tetap dijalankan eksplisit agar hasilnya pasti. Karena `npm run check`
juga dipakai pada clone baru, script `typecheck` diubah menjadi
`next typegen && tsc --noEmit` agar `LayoutProps` dan tipe route lain selalu
tersedia sebelum TypeScript diperiksa.

### 4.3 Lint, typecheck, unit test

```text
Test Files  27 passed (27)
     Tests  150 passed (150)
  Start at  22:44:24
```

### 4.4 Build dan E2E

```text
npm run build   Berhasil
38 passed (55.7s)
```

E2E dijalankan pada build produksi dengan database lokal dan `--project=chromium`.
Sebelum merge, worktree juga menjalankan E2E yang sama dan lulus **38/38**
(57,4 detik). Selisih waktu hanya variasi mesin.

## 5. Rollback

Jika upgrade perlu dibatalkan:

```bash
git revert c850962
npm install
npm run build
```

Commit `957c38b` adalah checkpoint pekerjaan sebelum upgrade. Jangan
menjalankan `npm audit fix --force` karena akan memaksa Prisma 7 dan berpotensi
merusak konfigurasi `package.json#prisma` serta driver database.

## 6. Catatan

- Upgrade tidak mengubah kode aplikasi; hanya `package.json` dan
  `package-lock.json`.
- Worktree `next-security-upgrade` dipakai untuk pengujian terpisah. Setelah
  merge dan verifikasi di checkout utama, worktree dapat dihapus.
- Advisory Next.js 16.4.3 sudah tidak muncul setelah upgrade.
