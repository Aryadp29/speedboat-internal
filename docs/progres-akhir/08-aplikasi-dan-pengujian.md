# Section 8 — Perancangan dan Pengembangan Aplikasi

**Penanggung jawab utama:** [PSI]
**Status:** draf kerja berbasis kode yang sudah berjalan. Tautan repositori,
tautan aplikasi, tangkapan layar, hasil KNF, dan SUS masih harus dilengkapi.

## 8.1 Metodologi pengembangan

Metode yang dipakai: **RAD/prototipe iteratif** (Kendall & Kendall), dengan
setiap fase menghasilkan prototipe yang dapat didemokan dan direvisi bersama
mitra. Alasan pemilihan:

- Kebutuhan dapat dijelaskan mitra secara bertahap; beberapa istilah operasional
  baru pasti setelah prototipe dilihat.
- Mitra tersedia memberi umpan balik singkat, sehingga iterasi lebih efektif
  daripada menunggu spesifikasi lengkap.
- Waktu satu semester menuntut increment yang dapat diuji, bukan big-bang.
- Antarmuka merupakan bagian risiko utama; prototipe lebih cepat memunculkan
  koreksi istilah dan alur.

Waterfall tidak dipilih karena perubahan istilah dan alur masih mungkin terjadi
setelah validasi 6.4. RAD murni juga tidak dipakai karena data harus tetap
konsisten dan diaudit, sehingga setiap iterasi melewati validasi, migrasi, dan
pengujian.

### 8.1.1 Jadwal tahap

Tanggal pasti diisi dari logbook. Status merujuk kondisi repositori.

| Tahap                   | Minggu | Aktivitas                                               | Luaran             | Status                             |
| ----------------------- | ------ | ------------------------------------------------------- | ------------------ | ---------------------------------- |
| Analisis masalah        | 1–2    | Instrumen 1–4, observasi, fishbone, prioritas           | Section 5          | `[PERLU DATA MITRA]`               |
| Perancangan proses      | 3–4    | BPMN as-is/to-be, KF/KNF, validasi mitra                | Section 6          | Draf selesai; validasi mitra belum |
| Perancangan data        | 4–5    | Inventaris, kualitas data, ERD, kamus data, visualisasi | Section 7          | Draf selesai; data nyata belum     |
| Perancangan aplikasi    | 5–6    | Use case, activity, sequence, arsitektur, UI/UX         | 8.2–8.5            | Selesai                            |
| Implementasi inti       | 7–10   | Auth, master data, pelayaran, laporan kru               | KF-01–KF-09        | Selesai                            |
| Implementasi verifikasi | 10–11  | Verifikasi, pengembalian, pembatalan, audit             | KF-10–KF-12, KF-17 | Selesai                            |
| Implementasi analitik   | 11–13  | Perawatan, dasbor, laporan, prediksi                    | KF-13–KF-16        | Selesai                            |
| Pengujian               | 13–14  | Unit, integrasi, E2E, KNF                               | 8.7                | Unit/E2E selesai; KNF/SUS belum    |
| UAT dan serah terima    | 15     | UAT, pengukuran indikator, pelatihan, berita acara      | Section 9          | Belum                              |
| Laporan akhir           | 15–16  | BAB I–V, lampiran, presentasi                           | Laporan            | Belum                              |

### 8.1.2 Iterasi dan KF

| Iterasi | Fase repo          | KF yang dikerjakan | Demo                                         |
| ------- | ------------------ | ------------------ | -------------------------------------------- |
| 0       | Fondasi            | —                  | Struktur proyek, lint, test                  |
| 1       | Database dan seed  | —                  | Skema dan data master                        |
| 2       | Autentikasi        | KF-01, KF-02       | Login tiga role                              |
| 3       | Master data        | KF-03–KF-05        | Kapal, rute, jadwal                          |
| 4       | Pelayaran          | KF-06–KF-08        | Pelayaran otomatis, penugasan, laporan sopir |
| 5       | Pengeluaran        | KF-09              | Laporan ABK dan foto nota                    |
| 6       | Verifikasi         | KF-10–KF-12, KF-17 | Antrean, pengembalian, pembatalan            |
| 7       | Perawatan          | KF-13              | Riwayat dan biaya perawatan                  |
| 8       | Dasbor dan laporan | KF-14, KF-15       | Ringkasan dan filter                         |
| 9       | Prediksi           | KF-16              | Tujuh hari dan MAE/MAPE                      |
| 10      | Pengerasan         | KNF-01–KNF-09      | CSP, backup, health check                    |

## 8.2 Pemodelan sistem (UML)

### 8.2.1 Use case diagram

Aktor sama dengan lane BPMN to-be: Owner, Sopir, ABK, dan Sistem. Sistem bukan
pengguna, tetapi digambarkan sebagai aktor sekunder karena menjalankan task
otomatis.

```mermaid
flowchart LR
  Owner(["Owner"])
  Sopir(["Sopir"])
  ABK(["ABK"])
  Sistem(["Sistem"])

  subgraph Aplikasi
    UC01(["UC-01 Masuk dan keluar"])
    UC02(["UC-02 Kelola akun"])
    UC03(["UC-03 Kelola kapal"])
    UC04(["UC-04 Kelola rute"])
    UC05(["UC-05 Kelola jadwal"])
    UC06(["UC-06 Buka pelayaran harian"])
    UC07(["UC-07 Tugaskan kru"])
    UC08(["UC-08 Laporan sopir"])
    UC09(["UC-09 Laporan ABK"])
    UC10(["UC-10 Verifikasi trip"])
    UC11(["UC-11 Kembalikan laporan"])
    UC12(["UC-12 Batalkan trip"])
    UC13(["UC-13 Catat perawatan"])
    UC14(["UC-14 Dasbor owner"])
    UC15(["UC-15 Laporan terverifikasi"])
    UC16(["UC-16 Prediksi"])
    UC17(["UC-17 Jejak audit"])
  end

  Owner --> UC01
  Sopir --> UC01
  ABK --> UC01
  Owner --> UC02
  Owner --> UC03
  Owner --> UC04
  Owner --> UC05
  Owner --> UC06
  Owner --> UC07
  Sopir --> UC08
  ABK --> UC09
  Owner --> UC10
  Owner --> UC11
  Owner --> UC12
  Owner --> UC13
  Owner --> UC14
  Owner --> UC15
  Owner --> UC16
  Sistem --> UC06
  Sistem --> UC17
  UC10 -.-> UC17
  UC11 -.-> UC17
  UC12 -.-> UC17
  UC13 -.-> UC17
```

### 8.2.2 Deskripsi use case

| Kode/nama                   | Aktor             | KF    | Prakondisi                                       | Alur utama                                                                                                              | Alur alternatif                                                                                                           | Pascakondisi                                          |
| --------------------------- | ----------------- | ----- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| UC-01 Masuk dan keluar      | Owner, Sopir, ABK | KF-01 | Akun aktif                                       | Buka `/login` → isi username/password → sistem memverifikasi → diarahkan sesuai role → logout menghapus sesi            | Password salah → pesan gagal; akun nonaktif → ditolak; tanpa sesi → diarahkan ke login                                    | Sesi aktif atau berakhir                              |
| UC-02 Kelola akun           | Owner             | KF-02 | Owner masuk                                      | Buka `/owner/users` → tambah/ubah akun → pilih role dan status → simpan                                                 | Password kosong saat ubah → password lama dipertahankan; owner terakhir tidak dapat dinonaktifkan                         | Akun tersimpan dan diaudit                            |
| UC-03 Kelola kapal          | Owner             | KF-03 | Owner masuk                                      | Buka `/owner/vessels` → tambah/ubah kapal → isi nama, kapasitas, status, masa dokumen → simpan                          | Nama duplikat → ditolak; data tidak valid → pesan                                                                         | Kapal tersimpan dan diaudit                           |
| UC-04 Kelola rute           | Owner             | KF-04 | Owner masuk                                      | Buka `/owner/routes` → isi asal, tujuan, tarif → simpan                                                                 | Kombinasi asal-tujuan duplikat → ditolak; tarif kosong → diperbolehkan dengan peringatan                                  | Rute tersimpan dan diaudit                            |
| UC-05 Kelola jadwal         | Owner             | KF-05 | Rute tersedia                                    | Buka `/owner/schedules` → pilih rute, jam, nomor voyage, arah → simpan                                                  | Kombinasi duplikat → ditolak; format jam salah → ditolak                                                                  | Jadwal tersimpan dan diaudit                          |
| UC-06 Buka pelayaran harian | Owner, Sistem     | KF-06 | Jadwal aktif                                     | Buka `/owner/voyages` pada hari ini/ke depan → sistem membuat dua pelayaran dan trip → tampilkan daftar                 | Tanggal lampau → tidak membuat baru; sudah ada → tidak menduplikasi                                                       | Pelayaran dan trip tersedia                           |
| UC-07 Tugaskan kru          | Owner             | KF-07 | Pelayaran ada                                    | Buka detail → pilih kapal, sopir, 2–3 ABK, satu pencatat → simpan                                                       | Kurang dari 2 ABK atau tanpa pencatat → ditolak; trip sudah berisi data → penugasan terkunci                              | Penugasan tersimpan dan diaudit                       |
| UC-08 Laporan sopir         | Sopir             | KF-08 | Ditugaskan, trip tidak terkunci                  | Buka `/sopir/voyages/[id]` → isi jam berangkat, jam tiba, kendala → simpan                                              | Jam tiba sebelum berangkat → ditolak; trip terverifikasi/dibatalkan → form tidak tersedia                                 | Laporan tersimpan, status kelengkapan diperbarui      |
| UC-09 Laporan ABK           | ABK pencatat      | KF-09 | Ditugaskan sebagai pencatat, trip tidak terkunci | Buka `/abk/voyages/[id]` → isi penumpang, BBM, liter, foto nota → tambah pengeluaran lain → simpan                      | Nota tidak valid → ditolak; BBM disimpan ulang → baris yang sama diperbarui; pengeluaran salah → dibatalkan dengan alasan | Laporan dan pengeluaran tersimpan                     |
| UC-10 Verifikasi trip       | Owner             | KF-10 | Laporan sopir dan ABK lengkap                    | Buka `/owner/verifications` → pilih trip → periksa jam, penumpang, biaya, nota → verifikasi                             | Laporan belum lengkap → tombol tidak tersedia; service menolak bila dipaksa                                               | Status `terverifikasi`, data terkunci, audit tercatat |
| UC-11 Kembalikan laporan    | Owner             | KF-11 | Trip `menunggu` atau `terverifikasi`             | Buka detail → pilih kembalikan → isi catatan → simpan                                                                   | Catatan kosong → ditolak; setelah diperbaiki laporan kembali `menunggu`                                                   | Status `dikembalikan`, catatan tampil ke pekerja      |
| UC-12 Batalkan trip         | Owner             | KF-12 | Trip belum/tidak final atau sudah dibuka kembali | Buka detail → pilih batalkan → isi alasan 5–1.000 karakter → konfirmasi                                                 | Trip `terverifikasi` → harus dikembalikan dulu; alasan kosong → ditolak                                                   | Status `dibatalkan`, keluar dari laporan dan antrean  |
| UC-13 Catat perawatan       | Owner             | KF-13 | Owner masuk                                      | Buka `/owner/maintenance` → tambah catatan → pilih kapal, tanggal, jenis, biaya, keterangan → simpan                    | Tanggal masa depan → ditolak; tautan trip bukan milik kapal → ditolak; koreksi memperbarui baris                          | Catatan tersimpan dan diaudit                         |
| UC-14 Dasbor owner          | Owner             | KF-14 | Ada data terverifikasi                           | Buka `/owner` → sistem menghitung 30 hari → tampilkan KPI, tren, komposisi, performa kapal, peringatan                  | Belum ada data → tampilan kosong dengan penjelasan                                                                        | Informasi ringkas tersedia                            |
| UC-15 Laporan terverifikasi | Owner             | KF-15 | Ada data terverifikasi                           | Buka `/owner/reports` → pilih rentang tanggal dan kapal → sistem menghitung → tampilkan KPI, grafik, rincian, perawatan | Rentang terbalik → ditolak; tidak ada data → pesan kosong                                                                 | Laporan periode tersedia                              |
| UC-16 Prediksi              | Owner             | KF-16 | Ada riwayat terverifikasi                        | Buka `/owner/predictions` → sistem memilih data 180 hari → hitung prediksi tujuh hari → tampilkan MAE/MAPE              | Riwayat kurang → metode cadangan; BBM kosong → ditandai                                                                   | Prediksi dan evaluasi tersedia                        |
| UC-17 Jejak audit           | Sistem            | KF-17 | Aksi kritis terjadi                              | Sistem menulis `user_id`, `action`, `entity`, `entity_id`, `metadata`, `timestamp`                                      | Penulisan audit gagal tidak membatalkan aksi bisnis (best-effort)                                                         | Jejak audit dan konteksnya tersimpan                  |

### 8.2.3 Activity diagram — laporan ABK sampai verifikasi

```mermaid
flowchart TD
  Start((Mulai)) --> A["ABK pencatat membuka trip"]
  A --> B{"Trip terkunci atau dibatalkan?"}
  B -- Ya --> B1["Form tidak ditampilkan"] --> End((Selesai))
  B -- Tidak --> C["Isi penumpang, BBM, liter, foto nota"]
  C --> D{"Data valid?"}
  D -- Tidak --> D1["Tampilkan pesan kesalahan"] --> C
  D -- Ya --> E["Simpan laporan dan hitung pendapatan"]
  E --> F["Perbarui status kelengkapan"]
  F --> G{"Sopir dan ABK lengkap?"}
  G -- Belum --> G1["Tampilkan menunggu laporan pasangan"] --> End
  G -- Ya --> H["Masuk antrean verifikasi"]
  H --> I["Owner memeriksa laporan dan nota"]
  I --> J{"Keputusan"}
  J -- Verifikasi --> K["Kunci data dan catat audit"] --> L["Masuk laporan dan dasbor"] --> End
  J -- Kembalikan --> M["Simpan catatan dan buka form"] --> C
  J -- Batalkan --> N["Simpan alasan dan keluarkan dari laporan"] --> End
```

### 8.2.4 Sequence diagram — verifikasi trip

```mermaid
sequenceDiagram
  actor ABK
  participant UI as Form ABK
  participant ACT as Server Action
  participant SVC as expenses/service
  participant DB as PostgreSQL
  actor OWN as Owner

  ABK->>UI: isi penumpang, BBM, nota
  UI->>ACT: submit laporan
  ACT->>ACT: validasi Zod
  ACT->>SVC: simpanLaporanTrip
  SVC->>DB: upsert expenses dan revenues
  SVC->>DB: update trips.crew_filled_at dan completeness
  SVC->>DB: insert audit_logs
  DB-->>SVC: sukses
  SVC-->>UI: hasil
  UI-->>ABK: status tersimpan

  OWN->>DB: buka antrean verifikasi
  DB-->>OWN: trip lengkap
  OWN->>ACT: verifikasi trip
  ACT->>SVC: verifikasiTrip
  SVC->>DB: cek status dan kelengkapan
  SVC->>DB: set terverifikasi, verified_by, verified_at
  SVC->>DB: insert audit trip.verify
  DB-->>OWN: data terkunci
```

Konsistensi: aktor pada diagram sama dengan lane 6.2; objek `trips`,
`expenses`, `revenues`, dan `audit_logs` sama dengan entitas 7.3.

## 8.3 Arsitektur dan teknologi

```mermaid
flowchart LR
  subgraph Klien
    B1["Browser Owner"]
    B2["Browser Sopir"]
    B3["Browser ABK"]
  end

  subgraph Server["Server Next.js 16"]
    P["proxy.ts<br/>CSP nonce, header keamanan"]
    R["React Server Components<br/>halaman dan layout"]
    A["Server Actions<br/>validasi dan mutasi"]
    S["Service layer<br/>aturan bisnis"]
    Q["Query layer<br/>baca data"]
    AU["Audit helper"]
    H["/api/health"]
    F["/api/receipts/[id]<br/>otorisasi berkas"]
  end

  subgraph Data
    DB[("PostgreSQL 16")]
    FS[("Disk UPLOAD_DIR<br/>foto nota")]
  end

  B1 --> P --> R
  B2 --> P
  B3 --> P
  R --> Q --> DB
  R --> A --> S --> DB
  S --> AU --> DB
  S --> FS
  F --> FS
  H --> DB
```

| Komponen     | Teknologi                                       | Alasan pemilihan                                                                                                              |
| ------------ | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Basis data   | PostgreSQL 16                                   | Transaksi andal, tipe tanggal/waktu lengkap, mendukung agregate laporan; dapat dipasang di VPS murah                          |
| Aplikasi web | Next.js 16.5.1 App Router, React 19, TypeScript | Satu codebase untuk server dan klien; render server mengurangi kebutuhan perangkat kuat; TypeScript mengurangi kesalahan tipe |
| UI           | Tailwind CSS v4, shadcn/ui                      | Komponen ringan, responsif, mudah disesuaikan dengan istilah mitra                                                            |
| Validasi     | Zod                                             | Aturan yang sama di klien dan server                                                                                          |
| ORM          | Prisma 6 + Prisma Migrate                       | Skema terbaca, migrasi terlacak, tipe aman                                                                                    |
| Auth         | Cookie httpOnly bertanda tangan + bcrypt        | Tidak memerlukan layanan eksternal; sesuai kebutuhan mitra kecil                                                              |
| Grafik       | Recharts                                        | Cukup untuk tren dan komposisi; tidak menambah biaya                                                                          |
| Pengujian    | Vitest, Playwright                              | Unit cepat dan E2E lintas role                                                                                                |
| Berkas       | Disk lokal di luar `public/`                    | Mitra belum memiliki object storage; biaya nol                                                                                |

### 8.3.1 Modul dan KF

| Modul        | Lokasi                      | KF                  |
| ------------ | --------------------------- | ------------------- |
| Auth         | `src/features/auth`         | KF-01               |
| Users        | `src/features/users`        | KF-02               |
| Master data  | `src/features/master-data`  | KF-03, KF-04, KF-05 |
| Voyages      | `src/features/voyages`      | KF-06, KF-07, KF-08 |
| Expenses     | `src/features/expenses`     | KF-09               |
| Revenue      | `src/features/revenue`      | KF-09 (pendapatan)  |
| Verification | `src/features/verification` | KF-10, KF-11, KF-12 |
| Maintenance  | `src/features/maintenance`  | KF-13               |
| Reports      | `src/features/reports`      | KF-14, KF-15        |
| Predictions  | `src/features/predictions`  | KF-16               |
| Audit        | `src/server/audit.ts`       | KF-17               |

### 8.3.2 Lokasi aplikasi dan biaya operasional

| Item                  | Kondisi                                              | Penanggung biaya     |
| --------------------- | ---------------------------------------------------- | -------------------- |
| Hosting aplikasi      | `[PERLU DATA TIM: VPS/rumah mitra/belum ditentukan]` | `[PERLU DATA MITRA]` |
| Database              | PostgreSQL pada server yang sama atau terpisah       | `[PERLU DATA MITRA]` |
| Domain dan TLS        | `[PERLU DATA TIM]`                                   | `[PERLU DATA MITRA]` |
| Penyimpanan foto nota | Disk server, harus ikut dicadangkan                  | `[PERLU DATA MITRA]` |
| Backup                | `npm run db:backup` ke folder terpisah               | `[PERLU DATA MITRA]` |

Aplikasi belum dipasang daring. Petunjuk instalasi ada pada `README.md` dan
`docs/OPERATIONS.md`.

## 8.4 Implementasi basis data

Pemetaan ERD ke tabel fisik. Skema lengkap ada di
`prisma/schema.prisma`; migrasi awal di
`prisma/migrations/20261026114213_init/migration.sql`, migrasi pembatalan di
`prisma/migrations/20261120150543_trip_cancellation/migration.sql`.

| Entitas (7.3)     | Nama tabel            | Primary key | Foreign key                                                                                     | Perubahan dari ERD dan alasan                                              |
| ----------------- | --------------------- | ----------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| User              | `users`               | `id`        | —                                                                                               | Tidak ada                                                                  |
| Vessel            | `vessels`             | `id`        | —                                                                                               | Tidak ada                                                                  |
| Route             | `routes`              | `id`        | —                                                                                               | `fare` nullable agar rute dapat dicatat sebelum tarif disepakati           |
| Schedule          | `schedules`           | `id`        | `route_id`                                                                                      | Tidak ada                                                                  |
| Voyage            | `voyages`             | `id`        | `vessel_id`, `driver_id`                                                                        | Keduanya nullable untuk pembuatan bertahap                                 |
| VoyageCrew        | `voyage_crew`         | `id`        | `voyage_id`, `user_id`                                                                          | Tidak ada                                                                  |
| Trip              | `trips`               | `id`        | `voyage_id`, `schedule_id`, `driver_filled_by`, `crew_filled_by`, `verified_by`, `cancelled_by` | Menambah `cancelled_at`, `cancelled_by`, `cancellation_reason` untuk KF-12 |
| Expense           | `expenses`            | `id`        | `trip_id`, `created_by`, `voided_by`                                                            | `voided_at`/`voided_by` menggantikan hapus permanen                        |
| Revenue           | `revenues`            | `id`        | `trip_id`                                                                                       | Tidak ada                                                                  |
| MaintenanceRecord | `maintenance_records` | `id`        | `vessel_id`, `source_trip_id`                                                                   | `source_trip_id` opsional untuk tautan kendala                             |
| Prediction        | `predictions`         | `id`        | `schedule_id`                                                                                   | Unik pada `target_date`, `schedule_id`, `method`                           |
| AuditLog          | `audit_logs`          | `id`        | `user_id`                                                                                       | Tidak ada                                                                  |

Aturan validasi dari 7.2 yang diterapkan:

- `users.username`, `vessels.name`, `routes(origin,destination)`,
  `schedules(route_id,voyage_number,direction)`, `voyages(date,voyage_number)`,
  `voyage_crew(voyage_id,user_id)`, `trips(voyage_id,schedule_id)`,
  `predictions(target_date,schedule_id,method)` unik.
- `ON DELETE CASCADE` pada `voyage_crew`, `trips`, `expenses`, `revenues`,
  `predictions`; `SET NULL` pada tautan trip perawatan.
- Tipe tanggal memakai `date`; waktu memakai `timestamptz(3)`.
- Validasi nominal dan liter dilakukan di lapisan Zod dan diperkuat `CHECK`
  database (DQ-02, DQ-03, DQ-09; migrasi
  `20261212000000_audit_metadata_and_checks`).
- `audit_logs.metadata` (JSONB) menyimpan konteks aksi kritis, sedangkan diff
  sebelum/sesudah yang lengkap belum dicatat (DQ-06).

## 8.5 Rancangan dan implementasi UI/UX

Prinsip: istilah mitra (“pelayaran”, “trip”, “ABK”, “nota”), satu formulir per
peran, dan aksi harian dalam sedikit langkah. Halaman Owner memakai sidebar dan
navigasi bawah pada layar kecil.

| Halaman            | Rute                      | Pengguna | KF / UC                           | Tangkapan layar    |
| ------------------ | ------------------------- | -------- | --------------------------------- | ------------------ |
| Beranda pengalih   | `/`                       | Semua    | KF-01 / UC-01                     | `[PERLU DATA TIM]` |
| Masuk              | `/login`                  | Semua    | KF-01 / UC-01                     | `[PERLU DATA TIM]` |
| Dasbor Owner       | `/owner`                  | Owner    | KF-14 / UC-14                     | `[PERLU DATA TIM]` |
| Antrean verifikasi | `/owner/verifications`    | Owner    | KF-10 / UC-10                     | `[PERLU DATA TIM]` |
| Daftar pelayaran   | `/owner/voyages`          | Owner    | KF-06 / UC-06                     | `[PERLU DATA TIM]` |
| Detail pelayaran   | `/owner/voyages/[id]`     | Owner    | KF-06, KF-07, KF-10, KF-11, KF-12 | `[PERLU DATA TIM]` |
| Daftar perawatan   | `/owner/maintenance`      | Owner    | KF-13 / UC-13                     | `[PERLU DATA TIM]` |
| Tambah perawatan   | `/owner/maintenance/new`  | Owner    | KF-13 / UC-13                     | `[PERLU DATA TIM]` |
| Ubah perawatan     | `/owner/maintenance/[id]` | Owner    | KF-13 / UC-13                     | `[PERLU DATA TIM]` |
| Prediksi           | `/owner/predictions`      | Owner    | KF-16 / UC-16                     | `[PERLU DATA TIM]` |
| Laporan            | `/owner/reports`          | Owner    | KF-15 / UC-15                     | `[PERLU DATA TIM]` |
| Daftar rute        | `/owner/routes`           | Owner    | KF-04 / UC-04                     | `[PERLU DATA TIM]` |
| Tambah rute        | `/owner/routes/new`       | Owner    | KF-04 / UC-04                     | `[PERLU DATA TIM]` |
| Ubah rute          | `/owner/routes/[id]`      | Owner    | KF-04 / UC-04                     | `[PERLU DATA TIM]` |
| Daftar jadwal      | `/owner/schedules`        | Owner    | KF-05 / UC-05                     | `[PERLU DATA TIM]` |
| Tambah jadwal      | `/owner/schedules/new`    | Owner    | KF-05 / UC-05                     | `[PERLU DATA TIM]` |
| Ubah jadwal        | `/owner/schedules/[id]`   | Owner    | KF-05 / UC-05                     | `[PERLU DATA TIM]` |
| Daftar pengguna    | `/owner/users`            | Owner    | KF-02 / UC-02                     | `[PERLU DATA TIM]` |
| Tambah pengguna    | `/owner/users/new`        | Owner    | KF-02 / UC-02                     | `[PERLU DATA TIM]` |
| Ubah pengguna      | `/owner/users/[id]`       | Owner    | KF-02 / UC-02                     | `[PERLU DATA TIM]` |
| Daftar kapal       | `/owner/vessels`          | Owner    | KF-03 / UC-03                     | `[PERLU DATA TIM]` |
| Tambah kapal       | `/owner/vessels/new`      | Owner    | KF-03 / UC-03                     | `[PERLU DATA TIM]` |
| Ubah kapal         | `/owner/vessels/[id]`     | Owner    | KF-03 / UC-03                     | `[PERLU DATA TIM]` |
| Dasbor Sopir       | `/sopir`                  | Sopir    | KF-08 / UC-08                     | `[PERLU DATA TIM]` |
| Detail trip Sopir  | `/sopir/voyages/[id]`     | Sopir    | KF-08 / UC-08                     | `[PERLU DATA TIM]` |
| Dasbor ABK         | `/abk`                    | ABK      | KF-09 / UC-09                     | `[PERLU DATA TIM]` |
| Detail trip ABK    | `/abk/voyages/[id]`       | ABK      | KF-09 / UC-09                     | `[PERLU DATA TIM]` |

Validasi UI/UX kepada mitra: `[PERLU DATA MITRA]` (tanggal, peserta, koreksi).
Setelah validasi, ubah istilah pada komponen, bukan hanya pada dokumen.

## 8.6 Implementasi dan kode program

| Item                       | Nilai                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| Repositori                 | <https://github.com/Aryadp29/speedboat-internal> (publik, dapat dibaca dosen tanpa undangan)      |
| Riwayat commit per anggota | `[PERLU DATA TIM: tautan commit/PR setiap anggota]` — seluruh commit masih memakai satu identitas |
| Aplikasi daring            | `[PERLU DATA TIM: URL aplikasi]`                                                                  |
| Instalasi lokal            | `README.md` bagian “Menjalankan proyek”                                                           |
| Dokumentasi teknis         | `README.md`, `docs/DECISIONS.md`, `docs/OPERATIONS.md`, `docs/HANDOVER.md`                        |
| Dokumentasi pengguna       | `[PERLU DATA TIM: user manual]`                                                                   |

Status KF:

| KF    | Modul/halaman                   | Status  | Catatan                                                              |
| ----- | ------------------------------- | ------- | -------------------------------------------------------------------- |
| KF-01 | Auth, `/login`                  | Selesai | Rate limit in-memory (A-05)                                          |
| KF-02 | Users, `/owner/users`           | Selesai | —                                                                    |
| KF-03 | Master data, `/owner/vessels`   | Selesai | —                                                                    |
| KF-04 | Master data, `/owner/routes`    | Selesai | Tarif masih opsional (A-07)                                          |
| KF-05 | Master data, `/owner/schedules` | Selesai | —                                                                    |
| KF-06 | Voyages, `/owner/voyages`       | Selesai | Pembuatan saat halaman dibuka, tanpa cron                            |
| KF-07 | Voyages, detail                 | Selesai | Terkunci setelah ada data                                            |
| KF-08 | Sopir                           | Selesai | —                                                                    |
| KF-09 | ABK                             | Selesai | —                                                                    |
| KF-10 | Verifikasi                      | Selesai | —                                                                    |
| KF-11 | Verifikasi                      | Selesai | —                                                                    |
| KF-12 | Verifikasi                      | Selesai | Final, belum ada pemulihan (A-11)                                    |
| KF-13 | Perawatan                       | Selesai | Foto nota bengkel belum didukung                                     |
| KF-14 | Dasbor Owner                    | Selesai | 30 hari tetap                                                        |
| KF-15 | Laporan                         | Selesai | Belum ada ekspor (A-12)                                              |
| KF-16 | Prediksi                        | Selesai | Model rata-rata tertimbang (A-13)                                    |
| KF-17 | Audit                           | Selesai | `metadata` JSONB menyimpan alasan/kunci aksi; diff lengkap belum ada |

## 8.7 Pengujian perangkat lunak

### 8.7.1 Pengujian unit dan integrasi

| Kelompok               | Berkas                                                                       | Jumlah test | Cara                 | Hasil |
| ---------------------- | ---------------------------------------------------------------------------- | ----------- | -------------------- | ----- |
| Auth dan keamanan      | `auth-rate-limit`, `auth-roles`, `auth-schema`, `auth-token`, `security-csp` | 24          | Vitest, fungsi murni | Lulus |
| Tanggal, format, form  | `date`, `format`, `form-data`                                                | 20          | Vitest               | Lulus |
| Pengeluaran dan nota   | `expense-rules`, `expense-schema`, `receipt-rules`                           | 11          | Vitest               | Lulus |
| Perawatan              | `maintenance-rules`, `maintenance-schema`                                    | 7           | Vitest               | Lulus |
| Master data            | `master-data-schema`                                                         | 8           | Vitest               | Lulus |
| Prediksi               | `prediction-model`, `prediction-rules`                                       | 11          | Vitest               | Lulus |
| Laporan dan pendapatan | `report-rules`, `report-schema`, `revenue`                                   | 16          | Vitest               | Lulus |
| Pengguna               | `user-rules`, `user-schema`                                                  | 11          | Vitest               | Lulus |
| Verifikasi             | `verification-rules`, `verification-schema`                                  | 8           | Vitest               | Lulus |
| Pelayaran dan dasbor   | `voyage-rules`, `voyage-schema`, `seed-planning`, `worker-dashboard`         | 22          | Vitest               | Lulus |

Total: 27 berkas, **150 test** dilaporkan Vitest (sebagian parameterized).
Perintah: `npm run check` (lint, typecheck, unit). Tanggal eksekusi:
**12 Desember 2026**. Bukti:
[`bukti/07-pengujian/2026-12-12-npm-check.md`](bukti/07-pengujian/2026-12-12-npm-check.md).

Integrasi dan E2E: 10 spec, **38 skenario**, Playwright, database lokal,
`workers: 1`. Perintah: `npm run test:e2e -- --project=chromium` pada build
produksi. Tanggal eksekusi: **12 Desember 2026**, hasil **38/38 lulus**. Bukti:
[`bukti/07-pengujian/2026-12-12-e2e-produksi.md`](bukti/07-pengujian/2026-12-12-e2e-produksi.md).
Setelah perbaikan A-04/A-06, E2E dijalankan ulang dan kembali **38/38 lulus**;
bukti gabungan migrasi, constraint, dan E2E ada di
[`bukti/07-pengujian/2026-12-12-perbaikan-a04-a06.md`](bukti/07-pengujian/2026-12-12-perbaikan-a04-a06.md).
Setelah upgrade Next.js ke 16.5.1, E2E juga kembali **38/38 lulus**; bukti ada di
[`bukti/07-pengujian/2026-12-12-upgrade-next-16.5.1.md`](bukti/07-pengujian/2026-12-12-upgrade-next-16.5.1.md).
Proyek `mobile-chromium` belum dijalankan pada sesi ini.

### 8.7.2 Pengujian black-box

Status **Lulus** berarti skenario tercakup oleh test otomatis yang lulus pada
eksekusi terakhir. Skenario tanpa otomasi ditandai **Belum diuji** dan wajib
dijalankan manual sebelum UAT. Jangan menyalin status tanpa log.

| Kode  | KF/UC        | Skenario                        | Data uji                      | Hasil diharapkan                                   | Hasil aktual | Status                                             |
| ----- | ------------ | ------------------------------- | ----------------------------- | -------------------------------------------------- | ------------ | -------------------------------------------------- |
| TC-01 | KF-01/UC-01  | Login valid                     | Akun owner1                   | Masuk ke `/owner`                                  | Sesuai       | Lulus (E2E `auth`)                                 |
| TC-02 | KF-01/UC-01  | Password salah                  | Password acak                 | Pesan gagal, sesi tidak dibuat                     | Sesuai       | Lulus (E2E `auth`)                                 |
| TC-03 | KF-01/UC-01  | Akses tanpa sesi                | URL owner                     | Diarahkan ke login                                 | Sesuai       | Lulus (E2E `auth`, `foundation`)                   |
| TC-04 | KF-01/UC-01  | Sopir membuka area owner        | Akun sopir1                   | Ditolak/diarahkan                                  | Sesuai       | Lulus (E2E `auth`)                                 |
| TC-05 | KF-02/UC-02  | Tambah akun                     | Username unik                 | Akun tampil dan dapat login                        | Sesuai       | Lulus (E2E `master-data`)                          |
| TC-06 | KF-02/UC-02  | Nonaktifkan akun                | Akun uji                      | Akun kehilangan akses                              | Sesuai       | Lulus (E2E `master-data`)                          |
| TC-07 | KF-03/UC-03  | Tambah/ubah kapal               | Nama unik, kapasitas          | Data tersimpan                                     | Sesuai       | Lulus (E2E `master-data`)                          |
| TC-08 | KF-04, KF-05 | Tambah rute dan jadwal          | Tarif, jam                    | Data tersimpan                                     | Sesuai       | Lulus (E2E `master-data`)                          |
| TC-09 | KF-06/UC-06  | Buka pelayaran hari ini         | Tanggal hari ini              | Dua pelayaran dan trip dibuat, tidak duplikat      | Sesuai       | Lulus (E2E `voyages`)                              |
| TC-10 | KF-07/UC-07  | Tugaskan kru                    | Kapal, sopir, 2 ABK, pencatat | Penugasan tersimpan                                | Sesuai       | Lulus (E2E `voyages`)                              |
| TC-11 | KF-07/UC-07  | Ubah penugasan setelah ada data | Trip berisi laporan           | Penugasan ditolak                                  | Sesuai       | Lulus (unit `voyage-rules`)                        |
| TC-12 | KF-08/UC-08  | Sopir isi jam dan kendala       | Jam valid                     | Laporan tersimpan                                  | Sesuai       | Lulus (E2E `voyages`)                              |
| TC-13 | KF-08/UC-08  | Jam tiba sebelum berangkat      | Jam terbalik                  | Ditolak                                            | Sesuai       | Lulus (unit `voyage-schema`)                       |
| TC-14 | KF-09/UC-09  | Laporan ABK lengkap             | Penumpang, BBM, nota          | Tersimpan dan status berubah                       | Sesuai       | Lulus (E2E `expenses`)                             |
| TC-15 | KF-09/UC-09  | Nota tipe tidak didukung        | Berkas teks                   | Ditolak                                            | Sesuai       | Lulus (E2E `expenses`)                             |
| TC-16 | KF-09/UC-09  | ABK non-pencatat                | Akun ABK lain                 | Form tidak tampil                                  | Sesuai       | Lulus (E2E `expenses`)                             |
| TC-17 | KF-10/UC-10  | Verifikasi trip lengkap         | Trip lengkap                  | Terkunci, audit tercatat                           | Sesuai       | Lulus (E2E `verification`)                         |
| TC-18 | KF-10/UC-10  | Verifikasi sebelum lengkap      | Hanya laporan ABK             | Tombol tidak tersedia                              | Sesuai       | Lulus (E2E `verification`)                         |
| TC-19 | KF-11/UC-11  | Kembalikan tanpa catatan        | Catatan kosong                | Ditolak                                            | Sesuai       | Lulus (E2E `verification`)                         |
| TC-20 | KF-11/UC-11  | Perbaiki laporan dikembalikan   | Catatan perbaikan             | Kembali ke antrean                                 | Sesuai       | Lulus (E2E `expenses`)                             |
| TC-21 | KF-12/UC-12  | Batalkan trip tanpa alasan      | Alasan kosong                 | Ditolak                                            | Sesuai       | Lulus (E2E `verification`)                         |
| TC-22 | KF-12/UC-12  | Batalkan trip terverifikasi     | Trip final                    | Ditolak sampai dibuka kembali                      | Sesuai       | Lulus (E2E `verification`)                         |
| TC-23 | KF-13/UC-13  | Catat dan ubah perawatan        | Kapal, biaya, tanggal         | Tersimpan dan berubah                              | Sesuai       | Lulus (E2E `maintenance`)                          |
| TC-24 | KF-13/UC-13  | Tanggal perawatan masa depan    | Tanggal besok                 | Ditolak                                            | Sesuai       | Lulus (E2E `maintenance`)                          |
| TC-25 | KF-14/UC-14  | Dasbor Owner                    | Data dummy                    | KPI dan tautan tampil                              | Sesuai       | Lulus (E2E `reports`)                              |
| TC-26 | KF-15/UC-15  | Filter laporan                  | Tanggal dan kapal             | Angka berubah sesuai filter                        | Sesuai       | Lulus (E2E `reports`)                              |
| TC-27 | KF-15/UC-15  | Rentang tanggal terbalik        | Akhir < awal                  | Ditolak                                            | Sesuai       | Lulus (E2E `reports`)                              |
| TC-28 | KF-16/UC-16  | Prediksi tujuh hari             | Riwayat dummy                 | Prediksi dan MAE tampil                            | Sesuai       | Lulus (E2E `predictions`)                          |
| TC-29 | KF-17/UC-17  | Audit aksi kritis               | Verifikasi, batal, perawatan  | Baris audit bertambah dan `metadata` berisi alasan | Sesuai       | Lulus (E2E `verification` dan script constraint)   |
| TC-30 | KNF-02       | Nota lintas pengguna            | Akun di luar pelayaran        | 404                                                | Sesuai       | Lulus (E2E `expenses`, baris 293)                  |
| TC-31 | KNF-01       | Header keamanan dan CSP         | Halaman publik                | Header lengkap, nonce berbeda                      | Sesuai       | Lulus (E2E `hardening`)                            |
| TC-32 | KNF-07       | Health check                    | DB hidup/mati                 | 200/503                                            | Sesuai       | Lulus (E2E `hardening`)                            |
| TC-33 | KNF-06       | Tampilan 360 px                 | Ponsel                        | Tanpa scroll horizontal, tugas selesai             | Sesuai       | Lulus (14/14 halaman 0 px; tugas lewat E2E 412 px) |
| TC-34 | KNF-05       | Waktu muat halaman              | Data satu semester            | p95 ≤ 3 detik                                      | Belum diukur | Belum diuji                                        |
| TC-35 | KNF-08       | SUS                             | 3–5 pengguna mitra            | Skor ≥ 68                                          | Belum diukur | Belum diuji                                        |

Kasus gagal yang ditemukan selama pengembangan tetap dicatat pada
`docs/DECISIONS.md`, misalnya perbaikan penanganan nota dan penguncian
penugasan. Untuk laporan akhir, tambahkan tabel riwayat kegagalan dan uji ulang;
laporan yang seluruhnya “Lulus” tanpa riwayat perbaikan justru mencurigakan.

### 8.7.3 Pengujian KNF

| KNF    | Metode                                     | Alat              | Target                     | Hasil                                  | Status             |
| ------ | ------------------------------------------ | ----------------- | -------------------------- | -------------------------------------- | ------------------ |
| KNF-01 | Uji akses tanpa sesi dan lintas role       | Playwright        | 0 akses tidak sah          | 6 skenario lulus                       | Terpenuhi sebagian |
| KNF-02 | Uji akses nota oleh pengguna lain          | Manual/Playwright | 100% 404                   | 100% 404 (TC-30)                       | Terpenuhi          |
| KNF-03 | Coba ubah data terverifikasi lewat service | Unit/integration  | 100% ditolak               | `[BELUM DIUKUR]`                       | Belum              |
| KNF-04 | Periksa baris audit setiap aksi kritis     | SQL/manual        | 100% tercatat              | `[BELUM DIUKUR]`                       | Belum              |
| KNF-05 | Lighthouse/Performance API pada data dummy | Chrome DevTools   | p95 ≤ 3 detik              | `[BELUM DIUKUR]`                       | Belum              |
| KNF-06 | Uji viewport 360×800                       | DevTools          | Tanpa scroll horizontal    | 14/14 halaman, 0 px luapan (TC-33)     | Terpenuhi          |
| KNF-07 | Matikan DB, buka health check; uji restore | Manual            | 200/503; restore berhasil  | Health lulus; restore `[BELUM DIUKUR]` | Sebagian           |
| KNF-08 | SUS setelah UAT                            | Kuesioner         | ≥ 68                       | `[BELUM DIUKUR]`                       | Belum              |
| KNF-09 | Uji browser dua versi terakhir             | Manual            | Semua tugas utama berjalan | `[BELUM DIUKUR]`                       | Belum              |

### 8.7.4 Pengujian usability

Rencana: 3–5 pengguna mitra (Owner, Sopir, ABK) menjalankan lima tugas:
melihat tugas hari ini, mengisi laporan, memverifikasi, membatalkan trip, dan
membuka laporan. Setelah itu isi SUS 10 pertanyaan. Laporkan skor **setiap**
pengguna, tugas yang gagal, dan bantuan yang diberikan, bukan hanya rata-rata.

| Pengguna | Peran                | Tugas selesai    | Kesulitan        | Skor SUS         |
| -------- | -------------------- | ---------------- | ---------------- | ---------------- |
| P-01     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-02     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-03     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-04     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-05     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
