# Catatan Keputusan Teknis

Dokumen ini mencatat keputusan penting selama pembangunan sistem. Setiap entri
berisi konteks, keputusan, dan konsekuensinya.

---

## D-001 — Proyek baru, terpisah dari `web-speed-boat`

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Workspace sudah berisi proyek lama `web-speed-boat` (Next.js Pages
Router, JavaScript) yang berfokus pada e-tiket. Spesifikasi baru meminta sistem
manajemen internal dengan Next.js App Router dan TypeScript.

**Keputusan:** Membuat proyek baru di `speedboat-internal/`. Proyek lama tidak
diubah dan tidak dihapus.

**Konsekuensi:** Tidak ada migrasi kode dari proyek lama. Referensi bisnis dan
dokumentasi lama tetap dapat dibaca, tetapi tidak menjadi dependensi.

---

## D-002 — Next.js 16, React 19, App Router

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Keputusan:** Memakai Next.js 16.4.3 dengan App Router, React 19, dan TypeScript
`strict`. Proyek memakai `src/` dan alias impor `@/*`.

**Konsekuensi:** Mengikuti konvensi Next.js 16, termasuk Server Components dan
`proxy.ts` bila proteksi route dibutuhkan. Dokumentasi Next.js di
`node_modules/next/dist/docs/` menjadi rujukan utama.

---

## D-003 — Tailwind CSS v4 dan shadcn/ui

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Keputusan:** Memakai Tailwind CSS v4, shadcn/ui dengan basis Radix, preset
Nova, serta token warna CSS. Warna utama biru laut, latar netral, dan badge
status hijau/kuning/merah.

**Konsekuensi:** Komponen UI berada di `src/components/ui/`. Kustomisasi tema
dilakukan lewat variabel CSS di `src/app/globals.css`, bukan file konfigurasi
Tailwind.

---

## D-004 — Font Plus Jakarta Sans

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Keputusan:** Memakai Plus Jakarta Sans melalui `next/font/google` sebagai satu
keluarga font antarmuka.

**Konsekuensi:** Build membutuhkan akses ke Google Fonts saat kompilasi. Font
di-self-host oleh Next.js pada hasil build.

---

## D-005 — npm sebagai package manager

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Keputusan:** Memakai npm dan mengunci versi Node minimal 20.9. Mesin
pengembangan saat ini memakai Node 24.18.1 dan npm 11.16.0.

**Konsekuensi:** Perintah dan lockfile menggunakan `package-lock.json`.

---

## D-006 — Prisma 6 dan PostgreSQL

**Tanggal:** 2026-10-26
**Status:** Direncanakan untuk Fase 1

**Keputusan:** Memakai PostgreSQL dengan Prisma Migrate. Versi Prisma yang
dipilih adalah 6.x untuk kestabilan pola yang sudah matang. Prisma 7 belum
dipakai karena memerlukan driver adapter tambahan dan menambah kompleksitas
konfigurasi awal.

**Konsekuensi:** PostgreSQL harus tersedia sebelum Fase 1 dijalankan. Mesin
pengembangan saat ini belum memiliki PostgreSQL, Docker, atau `psql`; ini
menjadi penghalang Fase 1 dan perlu diselesaikan lebih dulu.

---

## D-007 — Auth berbasis cookie httpOnly

**Tanggal:** 2026-10-26
**Status:** Direncanakan untuk Fase 2

**Keputusan:** Session disimpan dalam cookie `httpOnly`, `secure` pada produksi,
dan `sameSite=lax`. Password di-hash dengan bcrypt (`bcryptjs`) agar tidak
memerlukan build native di Windows. Pemeriksaan role dilakukan di server pada
setiap akses data.

**Konsekuensi:** Tidak memakai NextAuth agar alur internal tetap sederhana dan
mudah diaudit. Detail token dan masa berlaku session ditetapkan pada Fase 2.

---

## D-008 — Upload nota di luar folder publik

**Tanggal:** 2026-10-26
**Status:** Direncanakan untuk Fase 5

**Keputusan:** Foto nota disimpan di `storage/receipts/` (di luar `public/`).
Akses dilakukan melalui route server yang memeriksa sesi dan kepemilikan.

**Konsekuensi:** Folder `storage/` diabaikan Git, kecuali file `.gitkeep`.
Nama file diacak, tipe file dibatasi, dan ukuran maksimum diambil dari
`MAX_UPLOAD_SIZE_MB`.

---

## D-009 — Asumsi pendapatan sementara

**Tanggal:** 2026-10-26
**Status:** Diterapkan sebagai asumsi, belum dikonfirmasi owner

**Keputusan:** Pendapatan per trip dihitung sebagai `passenger_count × fare`
rute. Perhitungan diisolasi dalam modul tersendiri agar mudah diganti bila owner
ternyata mencatat pendapatan secara manual.

**Konsekuensi:** Angka pendapatan di laporan bersifat estimasi sampai aturan
final dikonfirmasi.

---

## D-010 — Metode prediksi awal

**Tanggal:** 2026-10-26
**Status:** Direncanakan untuk Fase 9

**Keputusan:** Prediksi memakai rata-rata historis per kombinasi hari dalam
minggu dan jadwal, dengan bobot lebih besar pada data terbaru. Tidak memakai
library machine learning. Implementasi dibungkus dalam satu interface agar
metode dapat diganti.

**Konsekuensi:** Hasil prediksi disimpan di tabel `predictions` untuk
dibandingkan dengan aktual.

---

## D-011 — Zona waktu dan mata uang

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Keputusan:** Zona waktu aplikasi adalah `Asia/Jakarta` (WIB) dan mata uang
Rupiah. Format mata uang memakai `formatRupiah` di `src/lib/format.ts`.

**Konsekuensi:** Perhitungan tanggal harus eksplisit menggunakan zona waktu
tersebut, bukan zona waktu server.

---

## D-012 — Data dummy terpisah dan dapat dihapus

**Tanggal:** 2026-10-26
**Status:** Direncanakan untuk Fase 1

**Keputusan:** Semua data operasional dummy ditandai `is_dummy = true` dan
disediakan perintah khusus untuk menghapusnya.

**Konsekuensi:** Seed master (kapal, rute, jadwal) tidak dianggap dummy dan tidak
ikut terhapus.

---

## D-013 — Git belum tersedia di mesin pengembangan

**Tanggal:** 2026-10-26
**Status:** Penghalang proses

**Konteks:** Perintah `git`, `docker`, dan `psql` tidak ditemukan di lingkungan
pengembangan.

**Dampak:** Aturan commit kecil dan sering belum dapat dijalankan. Fase 0 tetap
diselesaikan, tetapi commit baru dapat dilakukan setelah Git dipasang.

**Tindakan:** Meminta pengguna memasang Git (dan PostgreSQL untuk Fase 1).

---

## D-014 — Cache Components dinonaktifkan

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Scaffold Next.js 16 mengaktifkan `cacheComponents` dan
`partialPrefetching`. Sebagian besar halaman aplikasi ini menampilkan data
operasional yang berubah dan bergantung pada sesi pengguna.

**Keputusan:** Menonaktifkan kedua opsi tersebut.

**Konsekuensi:** Halaman dirender dinamis sesuai kebutuhan tanpa kewajiban
Suspense boundary untuk setiap akses data. Jika nanti ada halaman yang layak
di-cache, caching dapat ditambahkan secara lokal.
