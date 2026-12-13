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
`strict`. Proyek memakai `src/` dan alias impor `@/*`. Versi Next.js kemudian
diperbarui ke 16.5.1 pada 12 Desember 2026 untuk menutup advisory keamanan
(D-050).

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
**Status:** Diterapkan

**Keputusan:** Memakai PostgreSQL dengan Prisma Migrate. Versi Prisma yang
dipilih adalah 6.19.3 untuk kestabilan pola yang sudah matang. Prisma 7 belum
dipakai karena memerlukan driver adapter tambahan dan menambah kompleksitas
konfigurasi awal.

**Konsekuensi:** Database menggunakan PostgreSQL 16. Pada mesin pengembangan,
PostgreSQL dijalankan sebagai cluster lokal lewat `embedded-postgres`
(lihat D-015); produksi tetap memakai PostgreSQL standar. Prisma 6.19.3
memunculkan peringatan konfigurasi `package.json#prisma` yang akan berubah di
Prisma 7, serta advisory keamanan dev-only yang dicatat di D-016.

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
**Status:** Diterapkan pada Fase 5 (lihat D-030)

**Keputusan:** Foto nota disimpan di `storage/receipts/` (di luar `public/`).
Akses dilakukan melalui route server yang memeriksa sesi dan kepemilikan.

**Konsekuensi:** Folder `storage/` diabaikan Git, kecuali file `.gitkeep`.
Nama file diacak, tipe file dibatasi, dan ukuran maksimum diambil dari
`MAX_UPLOAD_SIZE_MB`.

---

## D-009 — Asumsi pendapatan sementara

**Tanggal:** 2026-10-26
**Status:** Diterapkan sebagai asumsi, belum dikonfirmasi owner (lihat D-032)

**Keputusan:** Pendapatan per trip dihitung sebagai `passenger_count × fare`
rute. Perhitungan diisolasi dalam modul tersendiri agar mudah diganti bila owner
ternyata mencatat pendapatan secara manual.

**Konsekuensi:** Angka pendapatan di laporan bersifat estimasi sampai aturan
final dikonfirmasi.

---

## D-010 — Metode prediksi awal

**Tanggal:** 2026-10-26
**Status:** Diterapkan, dirinci pada D-042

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
**Status:** Diterapkan

**Keputusan:** Semua data operasional dummy ditandai `is_dummy = true` dan
disediakan perintah khusus untuk menghapusnya.

**Konsekuensi:** Seed master (kapal, rute, jadwal) tidak dianggap dummy dan tidak
ikut terhapus.

---

## D-013 — Git dipasang dan repositori diinisialisasi

**Tanggal:** 2026-10-26
**Status:** Selesai

**Konteks:** Perintah `git`, `docker`, dan `psql` tidak ditemukan di lingkungan
pengembangan saat Fase 0 selesai.

**Tindakan:** Git 2.56.0.3 dipasang melalui `winget`. Repositori diinisialisasi
di `speedboat-internal/` dan commit awal dibuat. Identitas Git lokal untuk
proyek ini adalah `Capstone Developer <capstone@local>`.

**Konsekuensi:** Commit kecil dan sering dapat dijalankan. Terminal yang sudah
terbuka sebelum instalasi mungkin perlu dibuka ulang agar `git` tersedia di
`PATH`. Identitas lokal dapat diganti dengan identitas tim bila diperlukan.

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

---

## D-015 — PostgreSQL lokal lewat `embedded-postgres`

**Tanggal:** 2026-10-26
**Status:** Diterapkan, khusus development

**Konteks:** Docker, `psql`, dan layanan PostgreSQL tidak tersedia di mesin
pengembangan. Installer PostgreSQL resmi melalui `winget` gagal diunduh
(HTTP 403). Fase 1 tetap memerlukan database sungguhan untuk migrasi dan seed.

**Keputusan:** Memakai paket dev `embedded-postgres` versi `16.14.0-beta.17`
(binari PostgreSQL 16.14) untuk menjalankan cluster lokal di `.pgdata`.
Port, user, password, dan nama database dibaca dari `DATABASE_URL`. Inisialisasi
memakai encoding UTF8, locale `C`, dan timezone server `Asia/Jakarta`. Perintah
`npm run db:local` menjalankan cluster; Ctrl+C menghentikannya.

**Konsekuensi:** Data lokal persisten di `.pgdata` dan diabaikan Git. Ini bukan
pengganti PostgreSQL produksi: produksi tetap memakai server PostgreSQL standar
dan `prisma migrate deploy`. Paket masih beta dan hanya menjadi dev dependency;
jika PostgreSQL sistem tersedia, cukup arahkan `DATABASE_URL` ke server tersebut
tanpa mengubah kode.

---

## D-016 — Advisory keamanan dev-only pada Prisma 6

**Tanggal:** 2026-10-26
**Status:** Diterima; ditinjau ulang di Fase 10

**Konteks:** `npm audit` melaporkan tiga temuan high dari `deepmerge-ts < 8`
melalui `prisma -> @prisma/config`. Perbaikan otomatis memaksa Prisma 7.10.1,
yang merupakan perubahan mayor. `npm ls deepmerge-ts` menunjukkan paket hanya
berada di bawah CLI `prisma` (dev dependency), bukan di jalur runtime aplikasi.

**Keputusan:** Tetap memakai Prisma 6.19.3 sampai fase pengerasan. Tidak memakai
override `deepmerge-ts` 8 karena kompatibilitasnya dengan `@prisma/config` 6
belum diuji.

**Konsekuensi:** Temuan ini wajib ditinjau ulang saat upgrade Prisma atau di
Fase 10. Jangan menjalankan perintah Prisma terhadap input konfigurasi yang
tidak tepercaya.

**Tinjauan Fase 10 (2026-10-27):** Tetap memakai Prisma 6.19.3. Rantai terdampak
hanya CLI Prisma untuk development dan tidak dipakai saat aplikasi melayani
permintaan. Upgrade ke Prisma 7 ditunda karena memerlukan driver adapter dan
penyesuaian konfigurasi; lakukan sebagai pekerjaan terpisah dengan pengujian
migrasi penuh. Mitigasi saat ini: CLI hanya dijalankan oleh pengelola pada
mesin tepercaya, dan `node_modules` tidak pernah dipublikasikan.

---

## D-017 — Asumsi data master awal

**Tanggal:** 2026-10-26
**Status:** Menunggu konfirmasi owner

**Keputusan:** Seed awal memakai nama kapal "Speedboat Makarti 01" sampai "04",
kapasitas 32 penumpang, dan tanggal dokumen 2027–2028. Kapal 04 berstatus
`perawatan`. Ada dua rute pulang-pergi dengan tarif sementara Rp 100.000.
Jadwal voyage 1 adalah 06:00/12:00 dan voyage 2 adalah 08:00/15:00.

Akun development: `owner1`/`owner2`, `sopir1`/`sopir2`, dan `abk1`–`abk4`
dengan password contoh `owner123`, `sopir123`, dan `abk123`.

**Konsekuensi:** Nama kapal, kapasitas, tarif, tanggal dokumen, dan akun harus
diganti dengan data nyata sebelum dipakai di lingkungan sebenarnya. Password
contoh hanya untuk development dan wajib diganti. Sejak Fase 3, data tersebut
dapat dikoreksi oleh Owner melalui halaman master data tanpa mengubah kode.

---

## D-018 — Representasi tanggal dan waktu

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Keputusan:** Kolom `date` disimpan sebagai PostgreSQL `date` dan
direpresentasikan sebagai `Date` UTC tengah malam. Helper `parseDateOnly` dan
`formatDateOnly` mencegah pergeseran hari. Timestamp memakai `timestamptz`.
Waktu aktual WIB dibentuk dengan `combineWibDateAndTime` (offset tetap +7, tanpa
daylight saving). Tanggal "hari ini" dihitung memakai `Intl` pada zona
`Asia/Jakarta`.

**Konsekuensi:** Jangan memakai `new Date('YYYY-MM-DD')` atau
`toLocaleDateString` tanpa `timeZone` untuk data operasional. Semua tampilan
waktu memakai WIB.

---

## D-019 — Sesi stateless bertanda tangan dan verifikasi password

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Fase 2 memerlukan login staf tanpa menambah tabel sesi baru. Data
pengguna sudah memiliki `password_hash` bcrypt dan `active`.

**Keputusan:** Login memverifikasi password dengan `bcryptjs`. Username yang
tidak ditemukan tetap menjalankan perbandingan dengan hash dummy agar waktu
respons tidak membocorkan keberadaan akun. Sesi disimpan pada cookie
`speedboat_session` yang berisi payload `userId`, waktu terbit, dan waktu
kedaluwarsa yang ditandatangani HMAC-SHA256 memakai `AUTH_SECRET`. Cookie
memakai `httpOnly`, `sameSite=lax`, `path=/`, `secure` di produksi, dan berlaku
tujuh hari. Payload tidak memuat role atau data pribadi; role dan status akun
selalu dibaca ulang dari database pada setiap permintaan.

**Konsekuensi:** `AUTH_SECRET` wajib diisi minimal 32 karakter dan tidak boleh
dibagikan. Menonaktifkan akun langsung mencabut akses, tetapi mengganti password
belum otomatis membatalkan token yang sudah terbit. Jika pencabutan seluruh sesi
diperlukan, tambahkan versi sesi pada data pengguna pada fase pengerasan.

---

## D-020 — Rate limiting login in-memory

**Tanggal:** 2026-10-26
**Status:** Diterapkan, perlu penyimpanan bersama untuk multi-instance

**Konteks:** Login perlu dibatasi tanpa menambah infrastruktur baru pada Fase 2.

**Keputusan:** Maksimal lima kegagalan per kombinasi IP + username dalam 15
menit, dan maksimal dua puluh kegagalan per IP dalam 15 menit. Penghitung
disimpan di memori proses server. Login berhasil menghapus penghitung username,
tetapi tidak menghapus penghitung IP. Alamat klien dibaca dari
`x-forwarded-for` lalu `x-real-ip`.

**Konsekuensi:** Rate limit hilang saat server restart dan tidak dibagi antar
instance. Produksi multi-instance harus memakai penyimpanan bersama seperti
Redis atau tabel database. Reverse proxy wajib menimpa header alamat klien dari
luar agar penyerang tidak dapat memalsukannya. Batas ini adalah lapisan
pertahanan, bukan pengganti password yang kuat.

---

## D-021 — Otorisasi di halaman dan data access layer

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Layout dapat dirender sebagian tanpa menjalankan ulang pemeriksaan
untuk navigasi client-side. Menyembunyikan menu juga bukan kontrol akses.
Next.js menyediakan `proxy.ts` untuk pemeriksaan optimistis, tetapi keputusan
final tetap harus berada dekat data.

**Keputusan:** Setiap layout terlindungi memanggil `requireRole`, dan setiap
halaman terlindungi memanggil ulang `requireRole` sebagai pemeriksaan server.
`getCurrentUser` dipusatkan di data access layer dan mengembalikan hanya data
yang dibutuhkan UI. Pengguna yang tidak memiliki sesi diarahkan ke `/login`;
role yang salah diarahkan ke beranda role-nya sendiri. `proxy.ts` tidak dipakai
pada Fase 2 karena belum ada kebutuhan optimistis yang tidak dapat dipenuhi
pemeriksaan halaman.

**Konsekuensi:** Halaman baru wajib memanggil pemeriksaan role di halaman atau
service datanya, bukan hanya mengandalkan layout. Pemeriksaan kepemilikan
pelayaran akan ditambahkan pada fase operasional. Login dan logout dicatat ke
`audit_logs` secara best-effort agar gangguan pencatatan tidak mengunci staf.

---

## D-022 — Master data tidak dihapus permanen

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Data master sudah dipakai oleh relasi operasional. Menghapus kapal,
rute, jadwal, atau akun dapat merusak riwayat pelayaran dan audit.

**Keputusan:** Tidak ada tombol hapus pada halaman master data. Akun dicabut
aksesnya dengan status nonaktif; kapal yang tidak beroperasi memakai status
`perawatan`. Owner tidak dapat menonaktifkan akun sendiri, mengubah role akun
sendiri, atau menghilangkan akses owner aktif terakhir. Aturan ini diperiksa
kembali di dalam transaksi database serializable.

**Konsekuensi:** Data lama tetap dapat dibaca. Koreksi data dilakukan lewat
ubah, bukan hapus. Penghapusan hanya tersedia untuk data dummy melalui perintah
khusus dan untuk record uji Playwright melalui pembersihan Prisma.

---

## D-023 — Perubahan jadwal dan data historis

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Trip menyimpan referensi ke jadwal master. Perubahan jam atau rute
jadwal akan mengubah label perencanaan yang terlihat pada trip lama.

**Keputusan:** Jadwal tetap dapat diubah oleh Owner, tetapi halaman ubah
menampilkan peringatan bila jadwal sudah dipakai trip. Waktu aktual, catatan,
pengeluaran, pendapatan, dan status verifikasi trip tidak ikut berubah karena
disimpan pada trip. Perubahan jadwal dicatat ke audit log.

**Konsekuensi:** Owner harus menambah jadwal baru daripada mengubah jadwal lama
bila ingin mempertahankan label perencanaan historis secara ketat. Versioning
jadwal tidak ditambahkan pada Fase 3 agar tidak memperluas skema.

---

## D-024 — Form master data memakai server action dan service layer

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Fase 3 membutuhkan validasi, pemeriksaan role, audit, dan pesan
kesalahan yang konsisten tanpa menambah API route.

**Keputusan:** Form memakai React `useActionState` dan server action Next.js.
Setiap action memanggil `requireRole('owner')`, memvalidasi input dengan Zod,
lalu memanggil service. Service mengembalikan hasil terstruktur untuk kesalahan
yang dapat diperkirakan seperti duplikat atau aturan owner. Halaman create/edit
dipisah agar form tetap sederhana dan dapat diuji dengan Playwright.

**Konsekuensi:** Pemeriksaan role tidak bergantung pada layout. Pesan duplikat
dan aturan bisnis dapat ditampilkan dekat field terkait. Form client tidak
mengimpor Prisma atau kode server-only.

---

## D-025 — Pelayaran otomatis boleh belum memiliki kapal dan sopir

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Pelayaran harian dibuat otomatis dari jadwal, tetapi kapal, sopir,
dan ABK ditetapkan Owner setelahnya. Skema awal mewajibkan `vessel_id` dan
`driver_id`, sehingga pembuatan otomatis tidak mungkin dilakukan tanpa memilih
kapal dan sopir secara sembarang.

**Keputusan:** `Voyage.vesselId` dan `Voyage.driverId` dibuat opsional melalui
migrasi `voyage_assignment_optional`. Relasi kapal dan sopir juga opsional.
Pelayaran tanpa penugasan ditampilkan sebagai "Belum ditugaskan" dan tidak
muncul di halaman Sopir/ABK karena query pekerja memfilter berdasarkan
penugasan.

**Konsekuensi:** Database tidak dapat menjamin setiap pelayaran sudah ditugaskan;
jaminan tersebut berada di alur UI dan service. Input operasional hanya dapat
dilakukan setelah penugasan karena halaman pekerja memerlukan kecocokan
`driver_id` atau `voyage_crew.user_id`. Penghapusan penugasan tidak disediakan.

---

## D-026 — Pembuatan pelayaran idempoten saat halaman diakses

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Spesifikasi meminta dua pelayaran per tanggal tanpa cron. Server
juga harus aman bila dua pengguna membuka halaman yang sama hampir bersamaan.

**Keputusan:** `ensureVoyagesForDate` mengelompokkan jadwal berdasarkan
`voyageNumber`, lalu melakukan upsert unik `(date, voyageNumber)` dan
`createMany` trip dengan `skipDuplicates`. Operasi berjalan dalam transaksi
serializable dengan maksimal tiga percobaan ulang untuk konflik sementara.
Fungsi dipanggil saat Owner membuka tanggal hari ini atau tanggal mendatang,
serta saat Sopir/ABK membuka beranda hari ini.

**Konsekuensi:** Tanggal lampau tidak dibuatkan pelayaran kosong secara otomatis
agar riwayat tidak terisi data rekaan; data lampau yang sudah ada tetap
ditampilkan. Menambah jadwal baru akan melengkapi trip yang belum ada pada
kunjungan berikutnya. Bila tidak ada pengguna membuka halaman suatu tanggal,
tidak ada proses yang membuat baris untuk tanggal tersebut.

---

## D-027 — Penugasan terkunci setelah ada data operasional

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Mengubah kapal, sopir, atau ABK setelah trip diisi akan membuat
riwayat tidak konsisten dan dapat memindahkan tanggung jawab data yang sudah
tercatat.

**Keputusan:** Penugasan hanya dapat diubah selama seluruh trip masih kosong.
Service memeriksa ulang status di dalam transaksi sebelum menghapus dan membuat
ulang `voyage_crew`. Faktor pengunci meliputi waktu aktual, kendala, jumlah
penumpang, pengisian sopir/ABK, pengeluaran, pendapatan, dan status verifikasi.
Hanya kapal berstatus `aktif` serta akun Sopir/ABK aktif yang dapat dipilih,
dengan 2–3 ABK dan tepat satu pencatat.

**Konsekuensi:** Setelah data pertama disimpan, koreksi penugasan tidak tersedia
lewat UI. Ini melindungi audit dan kepemilikan data. Bila operasional benar-benar
memerlukan perubahan, diperlukan prosedur administratif khusus pada fase
pengerasan, bukan edit bebas dari halaman Owner.

---

## D-028 — Waktu aktual disimpan sebagai timestamptz dan laporan dikembalikan ke antrean verifikasi

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Form browser mengirim `datetime-local` tanpa zona waktu. Data harus
tetap benar meskipun server berjalan di zona waktu berbeda, dan laporan yang
diperbaiki setelah dikembalikan perlu diverifikasi ulang.

**Keputusan:** Input `YYYY-MM-DDTHH:mm` ditafsirkan sebagai WIB (UTC+7) lalu
disimpan sebagai `timestamptz`. Waktu tiba wajib setelah waktu berangkat.
Penyimpanan laporan Sopir menetapkan `driver_filled_at` dan memperbarui
completeness: `belum` bila belum ada isian, `sebagian` bila baru satu pihak,
`lengkap` bila sopir dan ABK sudah mengisi. Trip `terverifikasi` ditolak di
service. Trip `dikembalikan` yang diperbaiki Sopir kembali ke `menunggu` dan
catatan verifikasi lama dibersihkan agar Owner memeriksa ulang data terbaru.

**Konsekuensi:** Data aktual tidak bergantung pada zona waktu proses Node.js.
Pemeriksaan kepemilikan sopir (`voyage.driver_id`) dilakukan di query service,
bukan hanya di halaman. Kolom `crew_filled_at` baru diisi pada Fase 5, sehingga
setelah Fase 4 laporan sopir menghasilkan status `sebagian` sampai data ABK
tersedia.

---

## D-029 — Satu BBM aktif per trip dan pembatalan pengeluaran tanpa hapus

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** ABK pencatat perlu mengoreksi nominal BBM atau membatalkan
pengeluaran lain yang salah tanpa membuat baris ganda. Data operasional juga
tidak boleh dihapus permanen karena sudah menjadi bagian riwayat pelayaran.

**Keputusan:** Laporan ABK memakai satu pengeluaran BBM aktif per trip; bila
sudah ada, baris tersebut diperbarui, bukan ditambah. Pengeluaran lain dibuat
sebagai baris terpisah bertipe `lainnya`. Koreksi pengeluaran lain memakai
`voided_at` dan `voided_by`, bukan penghapusan. Hanya baris dengan
`voided_at = null` yang dihitung pada total dan ditampilkan. Penambahan maupun
pembatalan pengeluaran hanya boleh dilakukan oleh ABK pencatat pada trip yang
belum `terverifikasi`; trip `dikembalikan` kembali ke `menunggu` setelah
diperbaiki.

**Konsekuensi:** Riwayat pengeluaran yang dibatalkan tetap tersimpan untuk
audit. Penugasan tetap terkunci setelah pengeluaran pertama, meskipun kemudian
dibatalkan. Foto nota lama yang diganti tidak dihapus dari disk agar bukti lama
tidak hilang; hanya referensi terbaru yang dipakai aplikasi.

---

## D-030 — Foto nota divalidasi dari isi berkas dan disajikan lewat route ber-otorisasi

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Foto nota adalah bukti pengeluaran. Berkas tidak boleh dapat diakses
publik hanya karena diletakkan di `public/`, dan tipe berkas dari browser tidak
dapat dipercaya.

**Keputusan:** Berkas disimpan di `storage/receipts/` (di luar `public/`) dengan
nama UUID dan ekstensi yang ditentukan dari signature berkas. Tipe yang diterima
adalah JPEG, PNG, WebP, dan PDF. Ukuran maksimal dibaca dari
`MAX_UPLOAD_SIZE_MB` (default 5 MB), dan batas body Server Action diatur 10 MB
agar ada ruang untuk overhead multipart. Berkas disajikan melalui
`/api/receipts/[id]`; route memeriksa sesi dan hanya mengizinkan Owner, sopir
pelayaran tersebut, atau ABK yang ditugaskan. Respons memakai
`Cache-Control: private, no-store` dan `X-Content-Type-Options: nosniff`.

**Konsekuensi:** Tidak ada URL publik langsung ke nota. Pengguna yang tidak
berhak menerima 404 agar keberadaan record tidak bocor. Berkas seed dummy
berformat SVG tetap dapat dibaca untuk data contoh dan diberi CSP sandbox;
unggahan pengguna tidak menerima SVG. Bila `MAX_UPLOAD_SIZE_MB` dinaikkan di
atas 9 MB, batas body Server Action harus ikut dinaikkan sebelum unggahan
tersebut dapat diterima.

---

## D-031 — Laporan BBM menandai ABK selesai, pengeluaran tambahan tidak

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Completeness harus mencerminkan apakah bagian operasional utama
sudah diisi, bukan sekadar apakah ada satu baris pengeluaran.

**Keputusan:** Menyimpan laporan ABK (jumlah penumpang, BBM, dan nota BBM)
menetapkan `crew_filled_at`, `crew_filled_by`, serta completeness berdasarkan
`driver_filled_at`. Menambah atau membatalkan pengeluaran lain tidak mengubah
`crew_filled_at`. Trip `terverifikasi` ditolak di service, dan perbaikan trip
`dikembalikan` membersihkan catatan verifikasi serta mengembalikan status ke
`menunggu`.

**Konsekuensi:** Status `lengkap` baru muncul setelah sopir dan ABK sama-sama
mengisi. Data yang sudah terverifikasi tidak dapat diubah lewat UI maupun service
sampai Owner sengaja mengembalikannya melalui alur verifikasi Fase 6 (lihat
D-034).

---

## D-032 — Perhitungan pendapatan penumpang diisolasi

**Tanggal:** 2026-10-26
**Status:** Diterapkan, asumsi sementara

**Konteks:** Spesifikasi meminta logika pendapatan dan prediksi tidak tersebar
di komponen UI, karena rumusnya masih dapat berubah.

**Keputusan:** Perhitungan pendapatan penumpang ditempatkan di
`src/features/revenue/calculate.ts` sebagai fungsi murni. Saat laporan ABK
disimpan, service memperbarui atau membuat `Revenue` dengan sumber `penumpang`
dan nilai `jumlah penumpang × tarif rute`. Bila rute belum memiliki tarif,
tidak ada baris baru yang dibuat.

**Konsekuensi:** Perubahan asumsi tarif atau rumus cukup dilakukan di modul
tersebut. Pendapatan ini masih estimasi operasional, bukan pembukuan final, dan
belum menggantikan laporan Fase 8. Bila tarif rute berubah setelah data
tersimpan, nilai lama tidak dihitung ulang sampai laporan ABK disimpan kembali
sebelum verifikasi.

---

## D-033 — Verifikasi hanya untuk laporan lengkap dan langsung mengunci data

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Owner perlu menyetujui laporan sebelum data operasional dianggap
final. Verifikasi pada laporan yang masih terpotong akan menghasilkan data resmi
yang tidak lengkap.

**Keputusan:** Verifikasi hanya dapat dilakukan pada trip berstatus `menunggu`
yang sudah memiliki `driver_filled_at` dan `crew_filled_at`. Service memeriksa
kedua timestamp, bukan hanya nilai completeness yang tersimpan. Verifikasi
menetapkan `verification_status = terverifikasi`, `verified_by`,
`verified_at = now`, dan menghapus catatan pengembalian lama. Halaman detail
Owner menampilkan kondisi siap verifikasi, tombol verifikasi, dan tombol
pengembalian dengan catatan wajib. Aksi dicatat sebagai `trip.verify`.

**Konsekuensi:** Form Sopir dan ABK hilang setelah verifikasi, dan service
menolak perubahan meskipun aksi dikirim langsung. Trip yang belum lengkap tidak
bisa diverifikasi dan harus diselesaikan terlebih dahulu.

---

## D-034 — Pengembalian trip terverifikasi adalah pembukaan data yang disengaja

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Kesalahan tetap mungkin ditemukan setelah data diverifikasi. Data
final tidak boleh berubah diam-diam, tetapi Owner memerlukan jalur koreksi resmi.

**Keputusan:** Owner dapat mengembalikan trip berstatus `menunggu` atau
`terverifikasi` selama laporannya lengkap. Pengembalian wajib memiliki catatan
3–1.000 karakter, menetapkan `verification_status = dikembalikan`,
`verified_by`/`verified_at` sebagai jejak peninjau, dan menyimpan catatan untuk
Sopir/ABK. Trip `dikembalikan` tidak dapat diverifikasi sampai Sopir atau ABK
menyimpan perbaikan; penyimpanan tersebut mengosongkan jejak verifikasi dan
mengembalikan status ke `menunggu`. Aksi dicatat sebagai `trip.return`.

**Konsekuensi:** Data terverifikasi tetap terkunci untuk pengguna operasional,
tetapi Owner memiliki mekanisme pembukaan yang eksplisit dan tercatat. Catatan
pengembalian lama tampil di area pekerja sampai perbaikan disimpan.

---

## D-035 — Antrean verifikasi memakai detail trip sebagai ruang pemeriksaan

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Owner perlu menemukan laporan yang sudah lengkap tanpa membuka
setiap tanggal satu per satu. Pemeriksaan tetap membutuhkan konteks penugasan,
foto nota, dan data aktual.

**Keputusan:** `/owner/verifications` menampilkan trip `menunggu` yang sudah
lengkap, diurutkan dari tanggal paling lama. Setiap baris menautkan ke anchor
trip pada halaman detail pelayaran. Form verifikasi dan pengembalian hanya
berada di detail trip agar Owner melihat data dan nota sebelum mengambil
tindakan.

**Konsekuensi:** Antrean hanya berfungsi sebagai daftar kerja, bukan tempat
verifikasi massal. Trip yang dikembalikan keluar dari antrean sampai pekerja
menyimpan perbaikan.

---

## D-036 — Riwayat perawatan adalah catatan biaya yang dapat dikoreksi

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Tabel `maintenance_records` sudah tersedia sejak migrasi awal,
tetapi belum ada alur untuk mencatat servis dan biaya perawatan. Data ini
menyangkut biaya operasional, sehingga kesalahan input harus dapat diperbaiki
tanpa menghilangkan jejak.

**Keputusan:** Perawatan dikelola dalam modul `maintenance` dengan halaman
Owner `/owner/maintenance`, form tambah, dan form ubah. Field yang dipakai
adalah kapal, tanggal, jenis perawatan, biaya bilangan bulat, keterangan
opsional, dan trip sumber opsional. Catatan tidak dapat dihapus; koreksi
dilakukan melalui form ubah dan dicatat sebagai `maintenance.create` atau
`maintenance.update` pada `audit_logs`. Tidak ada perubahan schema atau migrasi
baru karena tabel sudah ada.

**Konsekuensi:** Riwayat biaya perawatan tetap tersedia untuk laporan Fase 8.
Penghapusan data perawatan hanya dapat dilakukan lewat pembersihan data
dummy/test, bukan dari UI operasional.

---

## D-037 — Tautan trip sumber diverifikasi terhadap kapal, status kapal tetap terpisah

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Kendala trip merupakan sumber informasi perawatan yang penting.
Tabel perawatan memiliki `source_trip_id`, sedangkan status kapal
`aktif`/`perawatan` sudah dikelola di master data.

**Keputusan:** Catatan perawatan dapat ditautkan ke trip. Di detail pelayaran,
trip dengan kendala menampilkan tombol "Catat perawatan" yang membawa kapal dan
trip sumber ke form. Service menolak tautan bila trip tidak ditemukan atau
berasal dari kapal yang berbeda. Catatan perawatan tidak mengubah status kapal
secara otomatis; status operasional tetap diubah Owner dari menu Kapal.

**Konsekuensi:** Riwayat perawatan dan ketersediaan kapal tidak saling
bertentangan. Owner dapat menandai kapal `perawatan` sebelum atau sesudah
servis tanpa memaksa setiap catatan biaya mengubah status operasional.

---

## D-038 — Tanggal perawatan tidak boleh di masa depan dan daftar memakai filter

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Catatan perawatan mewakili biaya yang sudah terjadi. Tanggal masa
depan akan membuat total biaya terlihat seolah-olah sudah dikeluarkan. Jumlah
catatan juga akan bertambah setiap bulan.

**Keputusan:** Service menolak tanggal perawatan setelah tanggal WIB hari ini.
Tanggal disimpan sebagai `date` tanpa waktu. Halaman riwayat menyediakan filter
kapal serta rentang tanggal inklusif (`gte` dan `lte`), dan ringkasan mengikuti
hasil filter. Belum ada pagination; bila volume data bertambah besar, pagination
dapat ditambahkan pada fase laporan tanpa mengubah model data.

**Konsekuensi:** Perawatan yang direncanakan untuk masa depan tidak dicatat
sebagai biaya. Owner memakai status kapal `perawatan` untuk menandai rencana
operasional, lalu mencatat biaya setelah pekerjaan dilakukan.

---

## D-039 — Laporan resmi hanya memakai trip terverifikasi

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Verifikasi Fase 6 menetapkan data final dan mengunci perubahan.
Laporan yang ikut menghitung trip `menunggu` atau `dikembalikan` akan berubah
lagi setelah koreksi dan dapat menampilkan angka yang belum disetujui Owner.

**Keputusan:** Dasbor dan halaman laporan hanya mengagregasi trip
`terverifikasi`. Jumlah trip yang sudah lengkap tetapi masih `menunggu`, trip
`dikembalikan`, dan trip belum lengkap ditampilkan terpisah sebagai peringatan
operasional. Pendapatan dan laba bersih diberi label estimasi karena memakai
nilai `Revenue` yang dihitung dari tarif rute saat laporan ABK disimpan.

**Konsekuensi:** Laporan tidak langsung berubah saat laporan baru diisi, tetapi
baru masuk setelah diverifikasi. Owner dapat melihat data yang belum masuk
laporan dari tautan antrean verifikasi. Angka historis tetap mengikuti nilai
pendapatan yang tersimpan, bukan tarif rute saat ini.

---

## D-040 — Perawatan masuk total biaya tetapi tidak dialokasikan ke pelayaran

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Catatan perawatan dapat ditautkan ke satu trip, tetapi biayanya
berlaku untuk kapal dan tidak selalu berasal dari trip. Mengalokasikan biaya ke
pelayaran sumber akan membuat laba pelayaran terlihat lebih kecil sekaligus
berisiko terhitung ganda bila satu catatan terkait satu trip.

**Keputusan:** Biaya perawatan dijumlahkan berdasarkan tanggal dan filter kapal,
masuk total biaya serta estimasi laba per kapal, tetapi tidak masuk kolom biaya
atau laba baris pelayaran. Halaman laporan menampilkan tabel perawatan terpisah
dan menjelaskan perlakuan ini.

**Konsekuensi:** Laba per pelayaran hanya memuat BBM dan biaya lain yang melekat
pada trip. Laba per kapal dan laba total mencerminkan seluruh biaya operasional
pada periode. Tidak ada perubahan schema atau migrasi.

---

## D-041 — Filter laporan memakai tanggal WIB dan agregasi server-side

**Tanggal:** 2026-10-26
**Status:** Diterapkan

**Konteks:** Halaman laporan perlu rentang tanggal yang mudah dipakai, aman
terhadap parameter URL yang tidak valid, dan grafik yang tetap ringan di client.
Data tanggal pelayaran disimpan sebagai `date` tanpa waktu.

**Keputusan:** Filter laporan memakai tanggal inklusif `YYYY-MM-DD` dengan zona
WIB, default 30 hari terakhir, serta preset 7 hari, 30 hari, bulan ini, dan bulan
lalu. Parameter URL divalidasi Zod dan nilai tidak valid kembali ke default.
Rentang terbalik ditolak dengan pesan yang terlihat. Agregasi, pengelompokan
kapal/pelayaran, dan pengisian hari kosong dilakukan di
`src/features/reports/rules.ts`; query Prisma berada di server dan Recharts hanya
menerima data siap tampil.

**Konsekuensi:** Grafik tidak mengakses database dan aturan laporan dapat diuji
tanpa browser. Belum ada ekspor CSV atau pagination; keduanya dapat ditambahkan
tanpa mengubah model data bila dibutuhkan pada fase berikutnya.

---

## D-042 — Prediksi memakai rata-rata tertimbang per jadwal dan hari

**Tanggal:** 2026-10-27
**Status:** Diterapkan

**Konteks:** Fase 9 membutuhkan perkiraan penumpang dan BBM untuk perencanaan
kapal, tetapi data historis tiap jadwal masih terbatas. Metode machine learning
akan sulit dijelaskan dan diuji dengan volume data saat ini.

**Keputusan:** Prediksi penumpang dan BBM memakai rata-rata tertimbang per
kombinasi `schedule_id` dan hari dalam minggu. Bobot data adalah
`0,5 ^ (umur_hari / 14)`, sehingga pengaruh data berkurang setengah setiap 14
hari. Bila kombinasi jadwal–hari belum memiliki data, model memakai rata-rata
jadwal, lalu hari dalam minggu lintas jadwal, lalu seluruh riwayat. Hanya trip
`terverifikasi` dalam 180 hari terakhir yang dipakai. Perhitungan berada di
`src/features/predictions/model.ts` di balik interface `ForecastModel`, tanpa
library machine learning.

Prediksi dibuat untuk tujuh hari mulai besok saat halaman
`/owner/predictions` dibuka, tanpa cron. Baris tanggal mendatang diperbarui
pada kunjungan berikutnya; setelah tanggal lewat, baris tidak diperbarui lagi
sehingga tersedia sebagai prediksi satu hari sebelum operasional untuk
dibandingkan dengan aktual. Hasil disimpan di tabel `predictions` yang sudah
ada, dengan `method = weighted-dow-schedule-v1`. Prediksi yang seluruh datanya
berasal dari data dummy ditandai `is_dummy = true`. Tidak ada migrasi baru.

**Konsekuensi:** Prediksi bergantung pada rutinitas Owner membuka halaman.
Bila halaman tidak dibuka pada hari sebelumnya, tidak ada prediksi tersimpan
untuk tanggal tersebut, dan evaluasi aktual tidak dapat dilakukan. Prediksi
penumpang tidak dipotong ke kapasitas; UI memberi peringatan bila melebihi
kapasitas kapal yang ditugaskan. Prediksi BBM bernilai kosong bila tidak ada
riwayat BBM yang sesuai. Model belum memperhitungkan hari libur, cuaca, atau
lonjakan permintaan khusus.

---

## D-043 — Evaluasi prediksi memakai prediksi tersimpan versus aktual terverifikasi

**Tanggal:** 2026-10-27
**Status:** Diterapkan

**Konteks:** Prediksi perlu dinilai tanpa mengubah data operasional dan tanpa
mengklaim akurasi dari data yang belum final atau dari backtest yang tidak
tersimpan.

**Keputusan:** Evaluasi membandingkan prediksi tersimpan untuk tanggal lampau
dalam 30 hari terakhir dengan `passenger_count` trip `terverifikasi` pada
jadwal dan tanggal yang sama. Halaman menampilkan jumlah perbandingan, MAE
(rata-rata selisih absolut), MAPE (rata-rata galat persentase), dan maksimal 10
baris terbaru. MAPE tidak menghitung aktual nol agar tidak membagi nol.
Ringkasan dan evaluasi berada di `src/features/predictions/rules.ts` sebagai
fungsi murni.

**Konsekuensi:** Angka akurasi baru muncul setelah ada prediksi yang tersimpan
sebelum tanggal operasional dan trip aktualnya sudah diverifikasi. Evaluasi ini
bukan jaminan performa model dan tidak memakai data `menunggu` atau
`dikembalikan`. Halaman prediksi tidak mengubah laporan resmi Fase 8.

---

## D-044 — Header keamanan, CSP ber-nonce, dan cache halaman staf

**Tanggal:** 2026-10-27
**Status:** Diterapkan

**Konteks:** Fase 10 membutuhkan pengerasan sebelum serah terima. Aplikasi
menyajikan data operasional dan foto nota, sehingga perlu perlindungan terhadap
clickjacking, sniffing tipe konten, dan penyimpanan cache bersama. CSP ketat
dengan nonce lebih kuat daripada `script-src 'unsafe-inline'`, tetapi harus
kompatibel dengan Next.js, React, Recharts, dan mode development.

**Keputusan:** `src/proxy.ts` membuat nonce acak pada setiap permintaan dokumen,
mengirim `Content-Security-Policy` pada request agar Next.js memberi nonce pada
script bawaannya, lalu mengirim CSP yang sama pada response. `script-src`
memakai `'strict-dynamic'`; `style-src` tetap mengizinkan inline style karena
React, Recharts, dan Tailwind memakainya. Mode development menambahkan
`'unsafe-eval'` dan `ws:`/`wss:` untuk HMR; produksi menambahkan
`upgrade-insecure-requests`. Proxy melewati aset statis dan `/api/health`.
Header lain (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
`Permissions-Policy`, COOP, CORP, dan HSTS di produksi) dipasang lewat
`next.config.ts`. Header `X-Powered-By` dimatikan. Halaman `/owner`, `/sopir`,
`/abk`, dan `/login` diberi `Cache-Control: private, no-store`.

**Konsekuensi:** Menambah sumber eksternal (script, font, gambar, API) harus
disertakan pada CSP di `src/server/security/csp.ts`. CSP ber-nonce membuat
halaman dirender dinamis; aplikasi memang sudah dinamis karena sesi cookie.
Proxy berjalan pada setiap permintaan dokumen dan server action, bukan pada aset
statis. Bila proxy dihapus atau diganti, nonce dan CSP ikut hilang.

---

## D-045 — Backup dan restore memakai pg_dump/pg_restore dengan runbook

**Tanggal:** 2026-10-27
**Status:** Diterapkan

**Konteks:** Backup database dan prosedur restore harus terdokumentasi sebelum
serah terima. Cluster `embedded-postgres` untuk development tidak menyertakan
`pg_dump`/`pg_restore`, sedangkan produksi memakai PostgreSQL standar. Restore
yang salah dapat menghapus data operasional.

**Keputusan:** Menambahkan `npm run db:backup` dan `npm run db:restore` yang
membungkus `pg_dump` format custom dan `pg_restore --clean --single-transaction`.
Kredensial diambil dari `DATABASE_URL`; `PG_BIN_DIR` dapat menunjuk folder
client tools bila tidak ada di `PATH`. Backup ditulis ke `BACKUP_DIR` (default
`./backups`) dan diabaikan Git. Restore wajib memakai `CONFIRM_RESTORE=yes` dan
mendukung `--dry-run`. Folder `UPLOAD_DIR` dicadangkan terpisah karena berisi
foto nota yang dirujuk database. Prosedur lengkap, jadwal retensi, dan langkah
verifikasi berada di `docs/OPERATIONS.md`.

**Konsekuensi:** Server produksi wajib memiliki PostgreSQL client tools 16.
`pg_restore --clean` mengganti objek database, sehingga aplikasi harus berhenti
dan backup terbaru harus dibuat sebelum restore. Backup database tanpa folder
foto nota dianggap tidak lengkap. Uji restore ke database terpisah disarankan
setiap tiga bulan.

---

## D-046 — Health check minimal tanpa data operasional

**Tanggal:** 2026-10-27
**Status:** Diterapkan

**Konteks:** Pengelola perlu memantau aplikasi dan koneksi database setelah
serah terima tanpa membuka halaman internal atau mengekspos data operasional.

**Keputusan:** `GET /api/health` mengembalikan `status`, `database`, dan
`checkedAt`. Respons 200 berarti aplikasi dan database sehat; 503 berarti
database tidak terjangkau. Endpoint tidak memerlukan sesi, tidak memuat data
pelayaran atau pengguna, dan memakai `Cache-Control: no-store`. Endpoint
dikecualikan dari proxy CSP agar pemantauan ringan, tetapi tetap mendapat header
keamanan dari `next.config.ts`.

**Konsekuensi:** Siapa pun yang dapat menjangkau jaringan aplikasi dapat melihat
status hidup/mati. Tidak ada detail error, versi, atau kredensial pada respons.
Pemantauan uptime harus diperlakukan sebagai sinyal, bukan pengganti pemeriksaan
log dan database.

---

## D-047 — Dasbor pekerja per leg dan antrean Owner yang langsung terlihat

**Tanggal:** 2026-10-27
**Status:** Diterapkan

**Konteks:** Dasbor `/abk` dan `/sopir` sebelumnya hanya menampilkan daftar
pelayaran dengan jadwal. Owner baru melihat laporan setelah Sopir dan ABK
sama-sama mengisi, sehingga laporan ABK yang sudah masuk tidak terlihat sampai
Sopir menyelesaikan bagiannya. Pekerja juga perlu melihat status Berangkat dan
Pulang tanpa membuka detail satu per satu.

**Keputusan:** Dasbor ABK dan Sopir menampilkan ringkasan harian dan kartu per
pelayaran dengan dua leg, yaitu Berangkat dan Pulang. Setiap leg menampilkan jam
aktual, jumlah penumpang, BBM, total biaya, status isian Sopir/ABK, status
verifikasi, catatan pengembalian, dan tombol aksi. ABK pencatat tetap mengisi
penumpang, BBM, pengeluaran, dan nota di halaman detail; Sopir tetap menjadi
pencatat jam aktual. Aturan tampilan berada di
`src/features/voyages/dashboard.ts` sebagai fungsi murni.

Antrean `/owner/verifications` kini menampilkan trip `menunggu` yang sudah
memiliki setidaknya satu laporan tersimpan, dengan label "Menunggu laporan
Sopir/ABK" bila pasangannya belum mengisi. Verifikasi tetap memakai
`canVerifyTrip`, sehingga tombol verifikasi baru tersedia setelah kedua laporan
lengkap. Tidak ada perubahan skema atau migrasi.

**Konsekuensi:** Owner dapat memantau laporan yang masuk lebih awal dan
mengetahui bagian yang masih ditunggu, tanpa kehilangan penguncian data.
Hitungan "Menunggu verifikasi" pada dasbor Owner tetap menghitung laporan yang
sudah lengkap, sedangkan antrean menampilkan total laporan yang masuk. Dasbor
pekerja hanya menampilkan tugas hari ini; riwayat dan ekspor belum ditambahkan.

---

## D-048 — Pembatalan trip memakai status verifikasi dan bersifat final

**Tanggal:** 2026-11-20
**Status:** Diterapkan

**Konteks:** Trip dapat batal beroperasi karena cuaca, kerusakan, atau sebab
lain. Tanpa status khusus, trip semacam ini tetap muncul sebagai pekerjaan yang
belum lengkap, terus menagih laporan Sopir/ABK, dan mengotori antrean
verifikasi, laporan, serta prediksi. Menghapus trip bukan pilihan karena data
yang sudah tercatat adalah bagian riwayat.

**Keputusan:** Status `dibatalkan` ditambahkan ke enum `VerificationStatus`,
bukan membuat enum baru, agar semua aturan verifikasi yang ada tetap satu
sumber. Trip menyimpan `cancelled_at`, `cancelled_by`, dan
`cancellation_reason`. Owner hanya dapat membatalkan trip berstatus `menunggu`
atau `dikembalikan` dengan alasan 5–1.000 karakter. Trip `terverifikasi` harus
dibuka kembali lebih dulu. Pembatalan berjalan dalam transaksi serializable,
dicatat sebagai `trip.cancel`, dan tidak menghapus laporan, pengeluaran,
pendapatan, atau jejak verifikasi sebelumnya.

Status `dibatalkan` mengunci laporan Sopir dan ABK melalui
`canEditDriverReport`/`canEditCrewReport`. Trip dibatalkan tidak masuk antrean
verifikasi, laporan resmi, dasar prediksi, atau hitungan laporan belum lengkap.
Dasbor pekerja menampilkan status dan alasan pembatalan tanpa form input.

**Konsekuensi:** Pembatalan bersifat final pada versi ini; belum ada pemulihan
dari UI. Kesalahan pembatalan harus ditangani secara administratif di database
dengan pertimbangan audit. Karena status berbagi enum dengan verifikasi, setiap
query yang memakai `verificationStatus` perlu memikirkan apakah trip
`dibatalkan` ikut atau harus dikecualikan. Migrasi
`20261120150543_trip_cancellation` menambahkan nilai enum, tiga kolom trip, dan
relasi ke pengguna pembatal.

---

## D-049 — Metadata audit dan `CHECK` constraint database

**Tanggal:** 2026-12-12
**Status:** Diterapkan

**Konteks:** Audit aplikasi menemukan dua kelemahan integritas. Pertama, jejak
audit hanya menyimpan pelaku, aksi, entitas, dan ID sehingga alasan pembatalan
atau nilai yang dicatat tidak dapat ditelusuri dari audit. Kedua, beberapa
nominal, volume, kapasitas, dan nilai prediksi hanya divalidasi di aplikasi;
penulisan langsung ke database atau seed dapat memasukkan nilai negatif.

**Keputusan:** `audit_logs` mendapat kolom `metadata` JSONB yang bersifat
opsional. Helper `recordAuditLog` menerima `metadata` bertipe
`Prisma.InputJsonValue`, dan titik aksi kritis mengisi konteks secukupnya:
alasan pembatalan, catatan pengembalian, jumlah penumpang/BBM, nominal
pengeluaran, biaya perawatan, penugasan pelayaran, serta perubahan pengguna dan
master data. Metadata tidak boleh memuat password, token, atau data pribadi yang
tidak diperlukan. Penulisan audit tetap best-effort.

Migrasi `20261212000000_audit_metadata_and_checks` juga menambahkan 11 `CHECK`
constraint: nominal pengeluaran/pendapatan/biaya perawatan tidak negatif, liter
BBM positif bila diisi, kapasitas kapal positif, tarif rute tidak negatif,
jumlah penumpang tidak negatif, nomor voyage positif, serta prediksi penumpang
dan BBM tidak negatif.

**Konsekuensi:** Database menolak nilai mustahil meskipun validasi aplikasi
dilewati. `metadata` mencatat konteks nilai kunci, tetapi bukan diff sebelum dan
sesudah per kolom; keterbatasan ini tetap tercatat sebagai L-10. Constraint baru
diverifikasi dengan `scripts/check-db-constraints.ts`, yang membuat data uji di
dalam satu transaksi lalu me-rollback seluruhnya. Bukti lengkap berada di
`docs/progres-akhir/bukti/07-pengujian/2026-12-12-perbaikan-a04-a06.md`.

---

## D-050 — Upgrade keamanan Next.js 16.5.1

**Tanggal:** 2026-12-12
**Status:** Diterapkan

**Konteks:** `npm audit` melaporkan `next@16.4.3` terkena beberapa advisory
moderate dengan rentang `16.0.0 - 16.4.4`. Perbaikan tersedia pada 16.5.1 dan
masih dalam major 16.x. Pekerjaan Progres Akhir dan perbaikan A-04/A-06 belum
di-commit, sehingga upgrade tidak dilakukan langsung di working tree utama.

**Keputusan:** Working tree di-commit sebagai checkpoint lokal (`957c38b`).
Upgrade dikerjakan di worktree dan branch terpisah
(`chore/next-16.5.1-security`), lalu diuji dengan `npx next typegen`,
`npm run check`, `npm run build`, dan E2E 38/38. Setelah lulus, branch
di-fast-forward ke `master` (`c850962`) dan `npm install` dijalankan di checkout
utama. `next` dan `eslint-config-next` menjadi 16.5.1.

Kebijakan npm 11.16.0 tidak menjalankan install script tanpa persetujuan, maka
`package.json` mendapat blok `allowScripts` untuk Prisma, esbuild,
`unrs-resolver`, dan embedded PostgreSQL. Tanpa blok ini, instalasi baru
melewati `postinstall` dan aplikasi tidak dapat dijalankan.

**Konsekuensi:** Advisory `next` tidak lagi muncul. Advisory Prisma 6 dan
tooling dev tidak diperbaiki karena `npm audit fix --force` akan memaksa Prisma 7
(major) dan berisiko merusak konfigurasi. Script `typecheck` kini menjalankan
`next typegen` lebih dulu agar `LayoutProps` dan tipe route tersedia pada clone
baru. Upgrade tidak mengubah kode aplikasi; hanya `package.json` dan
`package-lock.json`. Rollback dapat dilakukan dengan `git revert c850962` lalu
`npm install`. Bukti ada di
`docs/progres-akhir/bukti/07-pengujian/2026-12-12-upgrade-next-16.5.1.md`.

---

## D-051 - BPMN 2.0 untuk proses as-is dan to-be

**Tanggal:** 2026-12-13
**Status:** Diterapkan

**Konteks:** Section 6 masih memakai diagram Mermaid. Panduan Progres Akhir
meminta BPMN as-is dan to-be, dan checklist S6-01/S6-07/S6-16 menandainya
sebagai kekurangan. Diagram Mermaid tidak dapat dibuka sebagai berkas BPMN 2.0
dan tidak memiliki lane serta anotasi yang dapat diperiksa di bpmn.io.

**Keputusan:** Lima proses dimodelkan sebagai BPMN 2.0: empat as-is
(operasional, pelaporan, perawatan, perencanaan) dan satu to-be operasional.
Berkas disimpan di `docs/progres-akhir/bpmn/` bersama gambar PNG/SVG. Setiap
proses memakai satu pool dengan lane aktor. Aktivitas aplikasi memakai
`serviceTask`; aktivitas manusia memakai `userTask`. Text annotation memakai
kode `N01`-`N14` dan kode masalah `M-01`-`M-05`.

Tiga _parallel join_ ditambahkan (`Gateway_Join_A05`, `Gateway_Join_D03`,
`Gateway_Join_Laporan`) karena dua masukan memang harus sama-sama selesai.
`Gateway_G1` menjadi _inclusive gateway_ karena cabang "Ya" menuju Sopir dan ABK
sekaligus. `Gateway_G2`, `Gateway_G3`, `Gateway_A08`, dan `Gateway_D05` tetap
_exclusive_. Gateway ini tidak menambah aktivitas atau kebutuhan baru.

**Konsekuensi:** Mermaid pada Section 6 diperbarui agar sesuai dengan BPMN.
Berkas `.bpmn` divalidasi dengan `bpmn-moddle` 10.4.0 dan dirender dengan
`bpmn-js` 18; hasilnya lima berkas valid tanpa warning. BPMN as-is tetap harus
dicocokkan dengan Instrumen 2, dan BPMN to-be tetap harus divalidasi mitra pada
6.4. Jalur balik `Belum`/`Tidak` disederhanakan ke satu task sebagai wakil;
aplikasi dapat mengarahkan pengguna ke beberapa laporan yang belum lengkap.
Bukti ada di `docs/progres-akhir/bukti/06-bpmn/2026-12-13-validasi-bpmn.md`.

---

## D-052 - Tetap memakai Next.js, tidak migrasi ke Laravel

**Tanggal:** 2026-12-13
**Status:** Diterapkan

**Konteks:** Sebagian tim lebih nyaman memakai PHP, sehingga muncul
pertimbangan memindahkan aplikasi ke Laravel. Aplikasi yang ada dibangun dengan
Next.js 16 (App Router, Server Actions, React 19) dan Prisma 6 di atas
PostgreSQL: 12 model, 27 halaman, 7 modul Server Action, ±12.500 baris kode di
`src/`, 27 berkas unit test (±150 test), dan 11 berkas E2E (38 skenario) yang
semuanya lulus.

**Keputusan:** Aplikasi tetap memakai Next.js. Migrasi ke Laravel tidak
dilakukan. Kenyamanan tim diselesaikan dengan dokumentasi peta kode dan
pembagian tugas, bukan dengan menulis ulang aplikasi.

**Alasan:**

- Perpindahan framework berarti menulis ulang lapisan halaman, aksi, validasi,
  otorisasi, unggah berkas, laporan, dan seluruh test. Perkiraan 6–9 minggu
  untuk satu orang yang sudah paham domain, dan lebih lama bila belum familiar
  Laravel.
- Bukti teknis yang menopang checklist kesesuaian akan hangus: 150 unit test,
  38 skenario E2E, `npm run check`, `npm run build`, serta perbaikan A-04 dan
  A-06 (metadata audit dan 11 `CHECK` constraint).
- Sisa pekerjaan yang benar-benar kurang bersifat non-kode: Instrumen 1–4,
  persetujuan 5.4, validasi 6.4, data satu periode, UAT, SUS, baseline, dan
  pengukuran indikator. Waktu tim lebih bernilai dialokasikan ke sana.
- Tidak ada kewajiban stack dari dosen atau kampus yang mengharuskan PHP.

**Konsekuensi:**

- Tim yang lebih nyaman PHP bekerja pada dokumen, pengumpulan bukti, pengujian
  manual, dan penyusunan laporan; perubahan kode dibatasi pada berkas yang
  sudah dipetakan.
- Bila kelak Laravel tetap diperlukan (misalnya kebijakan kampus atau hosting
  hanya PHP), migrasi diperlakukan sebagai penulisan ulang terencana dengan
  skema PostgreSQL sebagai kontrak dan 38 skenario E2E sebagai kriteria
  paritas. Keputusan baru wajib dicatat sebelum implementasi dimulai.
- Risiko perawatan jangka panjang dicatat sebagai keterbatasan, bukan alasan
  mengubah arah di tengah pengerjaan Progres Akhir.

## D-053 - Menyelaraskan dokumen Progres Akhir dengan dokumen Progres 1 mitra

**Tanggal:** 2026-12-13
**Status:** Diterapkan

**Konteks:** Tim menerima berkas `731DgiTPkiDe2T3FGXIpgZPzvd8Jejleaau5vbzI (2).docx`
berisi Progres 1 Kelompok 7 (Tugas Pertemuan 7). Dokumen itu memuat profil mitra,
33 pertanyaan wawancara yang sudah dijawab, lembar observasi tiga tahap, kandidat
masalah K1-K4, dan dua foto lapangan. Sebelumnya dokumen Progres Akhir memakai
nama "Speedboat Makarti Jaya", mengisi kolom bukti dengan `[PERLU DATA MITRA]`,
dan menggambarkan proses as-is yang menyebut buku, nota, dan rekap Excel. Dokumen
mitra menyatakan hal sebaliknya: tidak ada catatan tertulis apa pun.

**Keputusan:**

1. Nama mitra menjadi **Sriwijaya Makarti**; "Makarti Jaya" hanya nama desa.
2. Kode `M-01`-`M-05` dipertahankan karena sudah dipakai pada BPMN, KF, TC, dan
   matriks keterlacakan, lalu ditambahkan pemetaan resmi ke Instrumen 3:
   `M-01`=K1/K2, `M-02`=K3, `M-03`=K3, `M-04`/`M-05` tanpa kandidat.
3. `M-04` dan `M-05` ditulis sebagai **fitur pendukung** yang belum punya bukti
   Instrumen 3, dengan dua opsi penyelesaian pada `05-masalah-dan-ruang-lingkup.md`
   §5.2.1 (Instrumen 1b atau pernyataan di luar ruang lingkup).
4. Proses as-is operasional dan pelaporan ditulis ulang sesuai Instrumen 1-2,
   termasuk label BPMN, Mermaid, tabel aktivitas, dan gambar PNG/SVG.
5. Profil mitra, nama/NIM/peminatan anggota, dan dua foto observasi dimasukkan ke
   `04-mitra-dan-instrumen.md`, `11-manajemen-proyek.md`, dan `bukti/02-observasi/`.
   Nomor telepon PIC disamarkan.

**Alasan:** Panduan menuntut setiap fitur dapat ditelusuri ke kandidat masalah
mitra. Menuliskan proses yang tidak pernah diamati (buku, nota, Excel) adalah
temuan yang dapat dibantah dokumen mitra sendiri. Mempertahankan kode `M-xx`
menghindari penomoran ulang 17 KF, 35 TC, dan 17 UAT, sedangkan pemetaan K
menjaga keterlacakan ke Instrumen 3.

**Konsekuensi:**

- Dokumen mengakui secara terbuka bahwa hanya K1-K3 yang terbukti; K4 menjadi
  kebutuhan non-fungsional dan M-04/M-05 berstatus fitur pendukung.
- BPMN as-is perawatan dan perencanaan tetap ada, tetapi seluruh kolom buktinya
  bertanda `[BELUM ADA BUKTI INSTRUMEN]` sampai wawancara susulan dilakukan.
- Bila Instrumen 1b tidak dibuat sebelum pengumpulan, BAB IV 4.3 dan 9.5 wajib
  menyatakan M-04/M-05 sebagai pengembangan di luar masalah mitra yang terbukti.
