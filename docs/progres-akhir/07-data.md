# Section 7 — Analisis dan Pemodelan Data

**Penanggung jawab utama:** [DTA]
**Status:** draf kerja. ERD dan kamus data sudah sesuai `prisma/schema.prisma`,
tetapi pemeriksaan kualitas data pada 7.2 **wajib memakai data nyata mitra
minimal satu periode**. Data pelanggan/pegawai harus disamarkan.

## 7.1 Inventaris data

Inventaris disusun dari kebutuhan fungsional 6.3 dan jawaban Bagian C Instrumen 1
(pertanyaan 16–20). Jawaban itu menyatakan mitra belum memiliki catatan
tertulis, sehingga kolom “Format saat ini” hanya memuat media yang benar-benar
disebut mitra.

| Data                     | Sumber                           | Format saat ini       | Pencatat | Lokasi penyimpanan                                            | Digunakan oleh      |
| ------------------------ | -------------------------------- | --------------------- | -------- | ------------------------------------------------------------- | ------------------- |
| Akun pengguna            | Milik mitra                      | Lisan                 | Owner    | Aplikasi `users`                                              | KF-01, KF-02        |
| Kapal                    | Milik mitra                      | Dokumen unit, ingatan | Owner    | Aplikasi `vessels`                                            | KF-03, KF-06        |
| Rute dan tarif           | Milik mitra                      | Lisan                 | Owner    | Aplikasi `routes`                                             | KF-04, KF-09, KF-15 |
| Jadwal                   | Milik mitra                      | Lisan                 | Owner    | Aplikasi `schedules`                                          | KF-05, KF-06        |
| Pelayaran harian         | Dihasilkan aplikasi              | Tidak ada             | Sistem   | `voyages`                                                     | KF-06, KF-07        |
| Kru pelayaran            | Milik mitra                      | WhatsApp, lisan       | Owner    | `voyage_crew`                                                 | KF-07               |
| Trip dan jam aktual      | Milik mitra, dihasilkan aplikasi | Tidak ada catatan     | Sopir    | `trips`                                                       | KF-08, KF-10        |
| Jumlah penumpang         | Milik mitra                      | Tidak ada catatan     | ABK      | `trips.passenger_count`                                       | KF-09, KF-14        |
| Pengeluaran BBM dan lain | Milik mitra                      | Tidak ada catatan     | ABK      | `expenses`                                                    | KF-09, KF-14        |
| Foto nota                | Milik mitra                      | Tidak ada             | ABK      | Disk `UPLOAD_DIR`, referensi di `expenses.receipt_photo_path` | KF-09, KF-10        |
| Pendapatan penumpang     | Dihasilkan aplikasi              | Tidak ada             | Sistem   | `revenues`                                                    | KF-09, KF-14        |
| Riwayat perawatan        | Milik mitra                      | `[BELUM DIDATA]`      | Owner    | `maintenance_records`                                         | KF-13, KF-15        |
| Prediksi                 | Dihasilkan aplikasi              | Tidak ada             | Sistem   | `predictions`                                                 | KF-16               |
| Jejak audit              | Dihasilkan aplikasi              | Tidak ada             | Sistem   | `audit_logs`                                                  | KF-17               |

Catatan bukti: Instrumen 1 menjawab bahwa mitra **tidak memiliki buku, Excel,
atau aplikasi** (jawaban 18) dan seluruh angka hanya ada dalam ingatan pengemudi
(jawaban 16–19). Karena itu kolom “Format saat ini” tidak boleh menyebut buku,
nota, atau spreadsheet yang tidak ada. Rincian dan kutipan ada pada
[`04-mitra-dan-instrumen.md`](04-mitra-dan-instrumen.md) §4.2.

Catatan privasi: aplikasi **tidak menyimpan identitas penumpang**, hanya jumlah
penumpang per trip. Data pribadi yang tersimpan terbatas pada nama, username,
dan nomor telepon kru. Nomor telepon tidak ditampilkan di laporan.

## 7.2 Pemeriksaan kualitas data

Pemeriksaan dilakukan pada data nyata satu periode. Dua jenis penanganan
dipisahkan: **pembersihan data lama** sebelum migrasi dan **aturan validasi**
agar masalah tidak terulang. Aturan validasi diteruskan ke 8.4. Sampai data satu
periode diterima, 7.2.1 berstatus daftar periksa dan angkanya tidak diisi.

### 7.2.1 Temuan pada data mitra

Menurut Instrumen 1, mitra belum memiliki catatan tertulis apa pun (tidak ada
buku, Excel, atau aplikasi). Karena itu tabel ini **belum berisi temuan
terukur**; isinya adalah daftar periksa yang akan dijalankan pada data satu
periode, ditambah aturan validasi yang sudah ditetapkan. Kolom **Jumlah** wajib
tetap kosong sampai data nyata diperiksa.

| Data        | Jenis masalah                    | Contoh temuan                                  | Jumlah               | Pembersihan data lama              | Aturan validasi                                                     | Sumber      |
| ----------- | -------------------------------- | ---------------------------------------------- | -------------------- | ---------------------------------- | ------------------------------------------------------------------- | ----------- |
| Kru         | Nama ganda dengan ejaan berbeda  | `[PERLU DATA MITRA: wawancara pemilik]`        | `[PERLU DATA MITRA]` | Gabungkan akun ganda               | `username` unik; nama dinormalisasi                                 | Instrumen 1 |
| Kru         | Nomor telepon kosong atau ganda  | `[PERLU DATA MITRA: wawancara pemilik]`        | `[PERLU DATA MITRA]` | Lengkapi lewat wawancara           | `phone` opsional; belum unik (A-08)                                 | Instrumen 1 |
| Kapal       | Nama kapal tidak konsisten       | `[PERLU DATA MITRA: periksa dokumen unit]`     | `[PERLU DATA MITRA]` | Gunakan nama resmi                 | `name` unik                                                         | Instrumen 1 |
| Rute        | Tarif kosong atau berbeda        | `[PERLU DATA MITRA: wawancara pemilik]`        | `[PERLU DATA MITRA]` | Tetapkan tarif berlaku             | `fare` masih nullable (A-07)                                        | Instrumen 1 |
| Jadwal      | Format jam berbeda               | `[PERLU DATA MITRA: wawancara pemilik]`        | `[PERLU DATA MITRA]` | Seragamkan `HH:mm`                 | Validasi `HH:mm`; kolom `varchar(5)`                                | Instrumen 1 |
| Trip        | Tanggal dan jam tidak lengkap    | `[PERLU DATA MITRA: keterangan kru]`           | `[PERLU DATA MITRA]` | Lengkapi dari wawancara kru        | `actual_departure` dan `actual_arrival` wajib saat laporan disimpan | Instrumen 2 |
| Penumpang   | Angka berbeda antar catatan      | `[PERLU DATA MITRA: bandingkan sopir dan ABK]` | `[PERLU DATA MITRA]` | Sepakati angka dari sopir dan ABK  | `passenger_count` bilangan bulat ≥ 0                                | Instrumen 2 |
| BBM         | Liter dan rupiah tidak konsisten | `[PERLU DATA MITRA: struk SPBU bila ada]`      | `[PERLU DATA MITRA]` | Cocokkan dengan struk bila ada     | `liters > 0`, `amount ≥ 0`, satu BBM aktif per trip                 | Instrumen 2 |
| Pengeluaran | Biaya tanpa nota                 | `[PERLU DATA MITRA: bukti yang ada]`           | `[PERLU DATA MITRA]` | Minta foto atau tandai tanpa bukti | Foto nota wajib untuk BBM pertama dan pengeluaran lain              | Instrumen 2 |
| Perawatan   | Jenis pekerjaan tidak baku       | `[BELUM DIDATA: perlu Instrumen 1b]`           | `[PERLU DATA MITRA]` | Petakan ke daftar jenis            | Kolom teks bebas; perlu daftar istilah                              | Instrumen 2 |
| Laporan     | Trip batal ikut dihitung         | `[PERLU DATA MITRA: hitung ulang pemilik]`     | `[PERLU DATA MITRA]` | Keluarkan dari rekap               | Laporan hanya memuat `terverifikasi`; `dibatalkan` dikecualikan     | Instrumen 2 |

### 7.2.2 Temuan rancangan yang dapat diverifikasi dari skema

Temuan ini tidak memerlukan data mitra karena terlihat langsung pada
`prisma/schema.prisma` dan migrasi.

| Kode  | Temuan                                                               | Bukti                                                                                                                           | Risiko                                                      | Penanganan                                                                                                        |
| ----- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| DQ-01 | `routes.fare` nullable                                               | `fare Int?`                                                                                                                     | Pendapatan dihitung 0 tanpa peringatan keras                | Wajibkan tarif saat rute dipakai; tampilkan peringatan pada laporan                                               |
| DQ-02 | Tidak ada `CHECK` nominal ≥ 0                                        | `expenses.amount Int`, `revenues.amount Int`                                                                                    | Nominal negatif dapat masuk bila validasi aplikasi dilewati | **Selesai 12 Des 2026**: `CHECK` pada `expenses`, `revenues`, dan `maintenance_records`                           |
| DQ-03 | `expenses.liters` tidak memiliki `CHECK > 0`                         | `Decimal?`                                                                                                                      | Liter nol/negatif mungkin tersimpan                         | **Selesai 12 Des 2026**: `CHECK ("liters" IS NULL OR "liters" > 0)`                                               |
| DQ-04 | `users.phone` tidak unik                                             | Tidak ada `@unique`                                                                                                             | Kontak ganda                                                | Tetapkan aturan unik atau validasi input                                                                          |
| DQ-05 | `schedules.departure_time` berupa `varchar(5)`                       | Bukan tipe `time`                                                                                                               | Format tidak konsisten bila diisi di luar aplikasi          | Validasi `HH:mm`; pertimbangkan tipe `time`                                                                       |
| DQ-06 | `audit_logs` tidak menyimpan nilai sebelum/sesudah                   | Hanya `action`, `entity`, `entity_id`                                                                                           | Jejak audit terbatas                                        | **Selesai 12 Des 2026**: kolom `metadata JSONB` diisi konteks aksi kritis                                         |
| DQ-07 | Data dummy tersebar di enam tabel                                    | `is_dummy` pada voyages, voyage_crew, trips, expenses, revenues, maintenance_records, predictions                               | Data dummy dapat mencemari laporan                          | Wajib `npm run db:clean:dummy` sebelum go-live                                                                    |
| DQ-08 | `voyages.vessel_id` dan `driver_id` nullable                         | Penugasan bertahap                                                                                                              | Pelayaran tanpa kapal dapat masuk laporan bila diverifikasi | Verifikasi mensyaratkan penugasan lengkap                                                                         |
| DQ-09 | Kapasitas, penumpang, tarif, dan prediksi belum dibatasi di database | `vessels.capacity`, `trips.passenger_count`, `routes.fare`, `predictions.*`, `schedules.voyage_number`, `voyages.voyage_number` | Nilai mustahil dapat masuk bila aplikasi dilewati           | **Selesai 12 Des 2026**: seluruh kolom memiliki `CHECK`; lihat migrasi `20261212000000_audit_metadata_and_checks` |

## 7.3 Model data menggunakan ERD dan kamus data

Notasi yang dipakai: **Crow's Foot**. Nama entitas pada diagram memakai bentuk
fisik (tabel) agar konsisten dengan 8.4.

```mermaid
erDiagram
  USER ||--o{ VOYAGE : "sopir"
  USER ||--o{ VOYAGE_CREW : "kru"
  USER ||--o{ TRIP : "mengisi"
  USER ||--o{ EXPENSE : "membuat"
  USER ||--o{ AUDIT_LOG : "menghasilkan"
  VESSEL ||--o{ VOYAGE : "dipakai"
  VESSEL ||--o{ MAINTENANCE_RECORD : "memiliki"
  ROUTE ||--o{ SCHEDULE : "memiliki"
  SCHEDULE ||--o{ TRIP : "dijadwalkan"
  SCHEDULE ||--o{ PREDICTION : "diprediksi"
  VOYAGE ||--o{ VOYAGE_CREW : "berisi"
  VOYAGE ||--o{ TRIP : "berisi"
  TRIP ||--o{ EXPENSE : "memiliki"
  TRIP ||--o{ REVENUE : "memiliki"
  TRIP ||--o{ MAINTENANCE_RECORD : "sumber kendala"

  USER {
    string id PK
    string username UK
    string password_hash
    enum role
    boolean active
  }
  VESSEL {
    string id PK
    string name UK
    int capacity
    enum status
    date document_expiry_date
  }
  ROUTE {
    string id PK
    string origin
    string destination
    int fare
  }
  SCHEDULE {
    string id PK
    string route_id FK
    string departure_time
    int voyage_number
    enum direction
  }
  VOYAGE {
    string id PK
    date date
    int voyage_number
    string vessel_id FK
    string driver_id FK
    boolean is_dummy
  }
  VOYAGE_CREW {
    string id PK
    string voyage_id FK
    string user_id FK
    boolean is_recorder
  }
  TRIP {
    string id PK
    string voyage_id FK
    string schedule_id FK
    datetime actual_departure
    datetime actual_arrival
    int passenger_count
    enum completeness_status
    enum verification_status
    datetime cancelled_at
  }
  EXPENSE {
    string id PK
    string trip_id FK
    enum type
    decimal liters
    int amount
    string receipt_photo_path
    datetime voided_at
  }
  REVENUE {
    string id PK
    string trip_id FK
    int amount
    string source
  }
  MAINTENANCE_RECORD {
    string id PK
    string vessel_id FK
    string source_trip_id FK
    date date
    string service_type
    int cost
  }
  PREDICTION {
    string id PK
    date target_date
    string schedule_id FK
    int predicted_passengers
    decimal predicted_fuel_liters
    string method
  }
  AUDIT_LOG {
    string id PK
    string user_id FK
    string action
    string entity
    string entity_id
    datetime timestamp
  }
```

### 7.3.1 Alasan kardinalitas

| Relasi                            | Kardinalitas | Alasan bisnis                                                                                                                                       |
| --------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vessels` — `voyages`             | 1 : 0..N     | Satu kapal dapat dipakai pada banyak pelayaran, tetapi satu pelayaran hanya memakai satu kapal. Kapal boleh belum ditugaskan saat pelayaran dibuat. |
| `users` — `voyages`               | 1 : 0..N     | Satu sopir dapat ditugaskan pada banyak pelayaran; satu pelayaran memiliki paling banyak satu sopir.                                                |
| `voyages` — `voyage_crew`         | 1 : 1..N     | Satu pelayaran membutuhkan 2–3 ABK; setiap baris kru hanya milik satu pelayaran.                                                                    |
| `users` — `voyage_crew`           | 1 : 0..N     | Satu ABK dapat ditugaskan pada banyak pelayaran. Tepat satu baris per pelayaran ditandai `is_recorder`.                                             |
| `voyages` — `trips`               | 1 : 1..N     | Satu pelayaran berisi dua leg, Berangkat dan Pulang. Setiap trip hanya milik satu pelayaran.                                                        |
| `routes` — `schedules`            | 1 : 0..N     | Satu rute dapat memiliki beberapa jadwal; satu jadwal hanya untuk satu rute.                                                                        |
| `schedules` — `trips`             | 1 : 0..N     | Satu jadwal dipakai pada banyak tanggal; satu trip memakai satu jadwal.                                                                             |
| `trips` — `expenses`              | 1 : 0..N     | Satu trip dapat memiliki BBM dan beberapa pengeluaran lain; setiap pengeluaran hanya milik satu trip.                                               |
| `trips` — `revenues`              | 1 : 0..N     | Satu trip dapat memiliki beberapa baris pendapatan; setiap baris hanya milik satu trip.                                                             |
| `vessels` — `maintenance_records` | 1 : 0..N     | Satu kapal memiliki banyak catatan perawatan; setiap catatan hanya untuk satu kapal.                                                                |
| `trips` — `maintenance_records`   | 1 : 0..N     | Satu trip dapat menjadi sumber beberapa catatan perawatan; tautan trip bersifat opsional.                                                           |
| `schedules` — `predictions`       | 1 : 0..N     | Prediksi dibuat per jadwal dan tanggal; satu jadwal dapat memiliki banyak prediksi.                                                                 |
| `users` — `audit_logs`            | 1 : 0..N     | Satu pengguna menghasilkan banyak jejak audit; setiap jejak dicatat atas nama satu pengguna.                                                        |

### 7.3.2 Kamus data

#### Tabel `users`

| Atribut         | Tipe data   | Format/domain           | Key | Wajib | Keterangan                              |
| --------------- | ----------- | ----------------------- | --- | ----- | --------------------------------------- |
| `id`            | String      | CUID                    | PK  | Ya    | Dibuat otomatis                         |
| `name`          | String(100) | Teks                    | —   | Ya    | Nama pengguna                           |
| `username`      | String(50)  | Huruf/angka             | UK  | Ya    | Untuk login                             |
| `password_hash` | String      | bcrypt                  | —   | Ya    | Tidak pernah ditampilkan                |
| `role`          | Enum        | `owner`, `sopir`, `abk` | —   | Ya    | Menentukan akses                        |
| `phone`         | String(20)  | Nomor telepon           | —   | Tidak | Belum unik (DQ-04)                      |
| `active`        | Boolean     | `true`/`false`          | —   | Ya    | Akun nonaktif langsung kehilangan akses |
| `created_at`    | Timestamptz | ISO 8601                | —   | Ya    | Waktu dibuat                            |
| `updated_at`    | Timestamptz | ISO 8601                | —   | Ya    | Waktu diubah                            |

#### Tabel `vessels`

| Atribut                | Tipe data   | Format/domain        | Key | Wajib | Keterangan                |
| ---------------------- | ----------- | -------------------- | --- | ----- | ------------------------- |
| `id`                   | String      | CUID                 | PK  | Ya    | Dibuat otomatis           |
| `name`                 | String(100) | Teks                 | UK  | Ya    | Nama kapal                |
| `capacity`             | Integer     | > 0                  | —   | Ya    | Jumlah penumpang maksimum |
| `status`               | Enum        | `aktif`, `perawatan` | —   | Ya    | Ketersediaan operasional  |
| `document_expiry_date` | Date        | `YYYY-MM-DD`         | —   | Ya    | Masa berlaku dokumen      |
| `created_at`           | Timestamptz | ISO 8601             | —   | Ya    | —                         |
| `updated_at`           | Timestamptz | ISO 8601             | —   | Ya    | —                         |

#### Tabel `routes`

| Atribut       | Tipe data   | Format/domain | Key         | Wajib | Keterangan       |
| ------------- | ----------- | ------------- | ----------- | ----- | ---------------- |
| `id`          | String      | CUID          | PK          | Ya    | —                |
| `origin`      | String(100) | Teks          | UK gabungan | Ya    | Asal             |
| `destination` | String(100) | Teks          | UK gabungan | Ya    | Tujuan           |
| `fare`        | Integer     | Rupiah        | —           | Tidak | Nullable (DQ-01) |
| `created_at`  | Timestamptz | ISO 8601      | —           | Ya    | —                |
| `updated_at`  | Timestamptz | ISO 8601      | —           | Ya    | —                |

#### Tabel `schedules`

| Atribut          | Tipe data   | Format/domain         | Key              | Wajib | Keterangan                  |
| ---------------- | ----------- | --------------------- | ---------------- | ----- | --------------------------- |
| `id`             | String      | CUID                  | PK               | Ya    | —                           |
| `route_id`       | String      | CUID                  | FK → `routes.id` | Ya    | Rute jadwal                 |
| `departure_time` | String(5)   | `HH:mm`               | —                | Ya    | Divalidasi aplikasi (DQ-05) |
| `voyage_number`  | Integer     | 1, 2, …               | UK gabungan      | Ya    | Nomor pelayaran             |
| `direction`      | Enum        | `berangkat`, `pulang` | UK gabungan      | Ya    | Arah leg                    |
| `created_at`     | Timestamptz | ISO 8601              | —                | Ya    | —                           |
| `updated_at`     | Timestamptz | ISO 8601              | —                | Ya    | —                           |

#### Tabel `voyages`

| Atribut         | Tipe data   | Format/domain  | Key               | Wajib | Keterangan             |
| --------------- | ----------- | -------------- | ----------------- | ----- | ---------------------- |
| `id`            | String      | CUID           | PK                | Ya    | —                      |
| `date`          | Date        | `YYYY-MM-DD`   | UK gabungan       | Ya    | Tanggal operasi WIB    |
| `voyage_number` | Integer     | 1, 2           | UK gabungan       | Ya    | Dua pelayaran per hari |
| `vessel_id`     | String      | CUID           | FK → `vessels.id` | Tidak | Boleh belum ditugaskan |
| `driver_id`     | String      | CUID           | FK → `users.id`   | Tidak | Boleh belum ditugaskan |
| `is_dummy`      | Boolean     | `true`/`false` | —                 | Ya    | Penanda data dummy     |
| `created_at`    | Timestamptz | ISO 8601       | —                 | Ya    | —                      |
| `updated_at`    | Timestamptz | ISO 8601       | —                 | Ya    | —                      |

#### Tabel `voyage_crew`

| Atribut       | Tipe data   | Format/domain  | Key               | Wajib | Keterangan                     |
| ------------- | ----------- | -------------- | ----------------- | ----- | ------------------------------ |
| `id`          | String      | CUID           | PK                | Ya    | —                              |
| `voyage_id`   | String      | CUID           | FK → `voyages.id` | Ya    | Cascade saat pelayaran dihapus |
| `user_id`     | String      | CUID           | FK → `users.id`   | Ya    | ABK                            |
| `is_recorder` | Boolean     | `true`/`false` | —                 | Ya    | Tepat satu per pelayaran       |
| `is_dummy`    | Boolean     | `true`/`false` | —                 | Ya    | Penanda dummy                  |
| `created_at`  | Timestamptz | ISO 8601       | —                 | Ya    | —                              |
| `updated_at`  | Timestamptz | ISO 8601       | —                 | Ya    | —                              |

#### Tabel `trips`

| Atribut               | Tipe data   | Format/domain                                             | Key                 | Wajib | Keterangan                        |
| --------------------- | ----------- | --------------------------------------------------------- | ------------------- | ----- | --------------------------------- |
| `id`                  | String      | CUID                                                      | PK                  | Ya    | —                                 |
| `voyage_id`           | String      | CUID                                                      | FK → `voyages.id`   | Ya    | —                                 |
| `schedule_id`         | String      | CUID                                                      | FK → `schedules.id` | Ya    | —                                 |
| `date`                | Date        | `YYYY-MM-DD`                                              | —                   | Ya    | Tanggal trip                      |
| `actual_departure`    | Timestamptz | ISO 8601                                                  | —                   | Tidak | Wajib saat laporan Sopir disimpan |
| `actual_arrival`      | Timestamptz | ISO 8601                                                  | —                   | Tidak | Harus setelah keberangkatan       |
| `issue_notes`         | Text        | Teks                                                      | —                   | Tidak | Kendala operasional               |
| `driver_filled_by`    | String      | CUID                                                      | FK → `users.id`     | Tidak | Sopir pengisi                     |
| `driver_filled_at`    | Timestamptz | ISO 8601                                                  | —                   | Tidak | Waktu laporan Sopir               |
| `passenger_count`     | Integer     | ≥ 0                                                       | —                   | Tidak | Diisi ABK                         |
| `crew_filled_by`      | String      | CUID                                                      | FK → `users.id`     | Tidak | ABK pencatat                      |
| `crew_filled_at`      | Timestamptz | ISO 8601                                                  | —                   | Tidak | Waktu laporan ABK                 |
| `completeness_status` | Enum        | `belum`, `sebagian`, `lengkap`                            | —                   | Ya    | Dihitung sistem                   |
| `verification_status` | Enum        | `menunggu`, `terverifikasi`, `dikembalikan`, `dibatalkan` | —                   | Ya    | Status verifikasi                 |
| `verified_by`         | String      | CUID                                                      | FK → `users.id`     | Tidak | Owner penyetuju                   |
| `verified_at`         | Timestamptz | ISO 8601                                                  | —                   | Tidak | Waktu verifikasi                  |
| `verification_notes`  | Text        | Teks                                                      | —                   | Tidak | Catatan pengembalian/verifikasi   |
| `cancelled_at`        | Timestamptz | ISO 8601                                                  | —                   | Tidak | Waktu pembatalan                  |
| `cancelled_by`        | String      | CUID                                                      | FK → `users.id`     | Tidak | Owner pembatal                    |
| `cancellation_reason` | Text        | 5–1.000 karakter                                          | —                   | Tidak | Wajib saat pembatalan             |
| `is_dummy`            | Boolean     | `true`/`false`                                            | —                   | Ya    | Penanda dummy                     |
| `created_at`          | Timestamptz | ISO 8601                                                  | —                   | Ya    | —                                 |
| `updated_at`          | Timestamptz | ISO 8601                                                  | —                   | Ya    | —                                 |

#### Tabel `expenses`

| Atribut              | Tipe data     | Format/domain        | Key             | Wajib | Keterangan                                   |
| -------------------- | ------------- | -------------------- | --------------- | ----- | -------------------------------------------- |
| `id`                 | String        | CUID                 | PK              | Ya    | —                                            |
| `trip_id`            | String        | CUID                 | FK → `trips.id` | Ya    | —                                            |
| `type`               | Enum          | `bbm`, `lainnya`     | —               | Ya    | Satu BBM aktif per trip                      |
| `liters`             | Decimal(10,2) | > 0                  | —               | Tidak | Wajib untuk BBM                              |
| `amount`             | Integer       | Rupiah, `CHECK >= 0` | —               | Ya    | `CHECK` DQ-02                                |
| `description`        | Text          | Teks                 | —               | Tidak | Keterangan pengeluaran lain                  |
| `receipt_photo_path` | Text          | Path                 | —               | Tidak | Wajib untuk BBM pertama dan pengeluaran lain |
| `created_by`         | String        | CUID                 | FK → `users.id` | Ya    | ABK pencatat                                 |
| `voided_by`          | String        | CUID                 | FK → `users.id` | Tidak | Pembatal pengeluaran                         |
| `voided_at`          | Timestamptz   | ISO 8601             | —               | Tidak | Waktu pembatalan; baris tidak dihapus        |
| `is_dummy`           | Boolean       | `true`/`false`       | —               | Ya    | Penanda dummy                                |
| `created_at`         | Timestamptz   | ISO 8601             | —               | Ya    | —                                            |
| `updated_at`         | Timestamptz   | ISO 8601             | —               | Ya    | —                                            |

#### Tabel `revenues`

| Atribut      | Tipe data   | Format/domain       | Key             | Wajib | Keterangan          |
| ------------ | ----------- | ------------------- | --------------- | ----- | ------------------- |
| `id`         | String      | CUID                | PK              | Ya    | —                   |
| `trip_id`    | String      | CUID                | FK → `trips.id` | Ya    | —                   |
| `amount`     | Integer     | Rupiah              | —               | Ya    | Estimasi dari tarif |
| `source`     | String(50)  | Default `penumpang` | —               | Ya    | Sumber pendapatan   |
| `is_dummy`   | Boolean     | `true`/`false`      | —               | Ya    | Penanda dummy       |
| `created_at` | Timestamptz | ISO 8601            | —               | Ya    | —                   |
| `updated_at` | Timestamptz | ISO 8601            | —               | Ya    | —                   |

#### Tabel `maintenance_records`

| Atribut          | Tipe data   | Format/domain  | Key               | Wajib | Keterangan             |
| ---------------- | ----------- | -------------- | ----------------- | ----- | ---------------------- |
| `id`             | String      | CUID           | PK                | Ya    | —                      |
| `vessel_id`      | String      | CUID           | FK → `vessels.id` | Ya    | —                      |
| `date`           | Date        | `YYYY-MM-DD`   | —                 | Ya    | Tidak boleh masa depan |
| `service_type`   | String(100) | Teks           | —                 | Ya    | Jenis pekerjaan        |
| `cost`           | Integer     | Rupiah         | —                 | Ya    | Biaya perawatan        |
| `description`    | Text        | Teks           | —                 | Tidak | Keterangan             |
| `source_trip_id` | String      | CUID           | FK → `trips.id`   | Tidak | Tautan kendala trip    |
| `is_dummy`       | Boolean     | `true`/`false` | —                 | Ya    | Penanda dummy          |
| `created_at`     | Timestamptz | ISO 8601       | —                 | Ya    | —                      |
| `updated_at`     | Timestamptz | ISO 8601       | —                 | Ya    | —                      |

#### Tabel `predictions`

| Atribut                 | Tipe data     | Format/domain              | Key                 | Wajib | Keterangan       |
| ----------------------- | ------------- | -------------------------- | ------------------- | ----- | ---------------- |
| `id`                    | String        | CUID                       | PK                  | Ya    | —                |
| `target_date`           | Date          | `YYYY-MM-DD`               | UK gabungan         | Ya    | Tanggal prediksi |
| `schedule_id`           | String        | CUID                       | FK → `schedules.id` | Ya    | UK gabungan      |
| `predicted_passengers`  | Integer       | ≥ 0                        | —                   | Ya    | Hasil model      |
| `predicted_fuel_liters` | Decimal(10,2) | ≥ 0                        | —                   | Ya    | Hasil model      |
| `method`                | String(50)    | `weighted-dow-schedule-v1` | UK gabungan         | Ya    | Versi metode     |
| `is_dummy`              | Boolean       | `true`/`false`             | —                   | Ya    | Penanda dummy    |
| `created_at`            | Timestamptz   | ISO 8601                   | —                   | Ya    | —                |
| `updated_at`            | Timestamptz   | ISO 8601                   | —                   | Ya    | —                |

#### Tabel `audit_logs`

| Atribut      | Tipe data   | Format/domain                                                                                                                                                                                                          | Key             | Wajib | Keterangan     |
| ------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----- | -------------- |
| `id`         | String      | CUID                                                                                                                                                                                                                   | PK              | Ya    | —              |
| `user_id`    | String      | CUID                                                                                                                                                                                                                   | FK → `users.id` | Ya    | Pelaku         |
| `action`     | String(100) | `trip.verify`, `trip.return`, `trip.cancel`, `expense.create`, `expense.void`, `maintenance.create`, `maintenance.update`, `voyage.assign`, `auth.login`, `auth.logout`, `user.*`, `vessel.*`, `route.*`, `schedule.*` | —               | Ya    | Aksi           |
| `entity`     | String(100) | Nama entitas                                                                                                                                                                                                           | —               | Ya    | Objek          |
| `entity_id`  | String      | CUID                                                                                                                                                                                                                   | —               | Ya    | ID objek       |
| `metadata`   | JSONB       | Objek konteks, misalnya `{"reason": "..."}`, `{"amount": 150000}`, `{"notes": "..."}`                                                                                                                                  | —               | Tidak | Konteks audit  |
| `timestamp`  | Timestamptz | ISO 8601                                                                                                                                                                                                               | —               | Ya    | Waktu kejadian |
| `created_at` | Timestamptz | ISO 8601                                                                                                                                                                                                               | —               | Ya    | —              |
| `updated_at` | Timestamptz | ISO 8601                                                                                                                                                                                                               | —               | Ya    | —              |

Catatan: `audit_logs` menyimpan konteks tambahan pada kolom `metadata` (DQ-06).
Metadata tidak boleh memuat password, token, atau data pribadi yang tidak
diperlukan. Nilai sebelum/sesudah yang lengkap belum disimpan sebagai diff
terstruktur; `metadata` mencatat nilai kunci pada saat aksi, bukan seluruh
riwayat perubahan per kolom.

## 7.4 Rancangan informasi dan visualisasi

Kebutuhan informasi diambil dari pertanyaan 22–24 dan 33 Instrumen 1. Tabel
berikut memetakan kebutuhan ke halaman yang **sudah ada**, agar tidak ada
visualisasi yang muncul tanpa sumber data.

| Kebutuhan informasi mitra                                     | Pengguna | Indikator/statistik                           | Sumber data                                            | Visualisasi dan alasan                                                         | Frekuensi             |
| ------------------------------------------------------------- | -------- | --------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ | --------------------- |
| Bagaimana penumpang dan pendapatan bergerak 30 hari terakhir? | Owner    | Penumpang, pendapatan, biaya, laba per hari   | `trips`, `revenues`, `expenses`, `maintenance_records` | Grafik area untuk tren waktu; area menekankan volume kumulatif                 | Setiap halaman dibuka |
| Dari mana biaya terbesar berasal?                             | Owner    | Komposisi BBM, biaya lain, perawatan          | `expenses`, `maintenance_records`                      | Grafik lingkaran 3 bagian; masih di bawah batas 5 bagian                       | Setiap halaman dibuka |
| Kapal mana yang paling produktif?                             | Owner    | Trip terverifikasi, penumpang, laba per kapal | `voyages`, `trips`, `expenses`                         | Tabel ringkasan per kapal; perbandingan angka lebih tepat dibaca sebagai tabel | Setiap halaman dibuka |
| Bagaimana kinerja periode tertentu?                           | Owner    | KPI dan tren dalam rentang tanggal            | Sama seperti dasbor                                    | Kartu KPI, grafik area, tabel rincian                                          | Per periode/filter    |
| Trip mana yang menyumbang biaya dan pendapatan?               | Owner    | Rincian per pelayaran                         | `trips`, `expenses`, `revenues`                        | Tabel rincian dengan filter                                                    | Per periode/filter    |
| Berapa perkiraan penumpang dan BBM tujuh hari ke depan?       | Owner    | Prediksi per jadwal dan tanggal               | `predictions`, `schedules`                             | Tabel prediksi dan ringkasan MAE/MAPE                                          | Setiap halaman dibuka |
| Apakah data operasional sudah lengkap dan terverifikasi?      | Owner    | Jumlah menunggu, dikembalikan, dibatalkan     | `trips`                                                | Kartu peringatan dan tautan ke antrean                                         | Setiap halaman dibuka |

Ketentuan yang sudah dipenuhi:

- Definisi indikator: laporan hanya memakai trip `terverifikasi`; trip
  `dibatalkan` dan `menunggu` tidak masuk angka utama.
- Tren waktu memakai grafik area/garis; komposisi memakai lingkaran tiga bagian.
- Seluruh angka dapat dihitung dari atribut pada ERD. Tidak ada statistik yang
  memerlukan atribut baru.

Yang masih perlu disepakati mitra: definisi “laba bersih” (apakah perawatan
dialokasikan per trip), periode dasbor (30 hari saat ini), dan apakah laporan
perlu ekspor Excel. Perubahan definisi harus dicatat sebagai revisi 7.4 dan
memengaruhi 9.2.
