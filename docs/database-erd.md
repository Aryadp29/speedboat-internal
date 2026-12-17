# 7.3 Model Data Menggunakan ERD dan Kamus Data

## Diagram Entity Relationship (ERD)

Susun ERD (referensi notasi Crow's Foot) yang memuat entitas, atribut, relasi, kardinalitas, dan identifier/key. Gunakan satu notasi secara konsisten di seluruh laporan.

```mermaid
erDiagram
    User ||--o{ Voyage : "mengemudikan"
    User ||--o{ VoyageCrew : "ditugaskan sebagai"
    User ||--o{ Trip : "mengisi laporan sopir"
    User ||--o{ Trip : "mengisi laporan ABK"
    User ||--o{ Trip : "memverifikasi"
    User ||--o{ Trip : "membatalkan"
    User ||--o{ Expense : "mencatat"
    User ||--o{ Expense : "membatalkan"
    User ||--o{ AuditLog : "melakukan aksi"
    
    Vessel ||--o{ Voyage : "ditugaskan ke"
    Vessel ||--o{ MaintenanceRecord : "memiliki riwayat"
    
    Route ||--o{ Schedule : "memiliki jadwal"
    
    Schedule ||--o{ Trip : "direalisasikan dalam"
    Schedule ||--o{ Prediction : "diprediksi untuk"
    
    Voyage ||--o{ VoyageCrew : "memiliki ABK"
    Voyage ||--o{ Trip : "terdiri dari"
    
    Trip ||--o{ Expense : "mengeluarkan biaya"
    Trip ||--o{ Revenue : "menghasilkan pendapatan"
    Trip ||--o{ MaintenanceRecord : "memicu perawatan (opsional)"
    
    User {
        string id PK
        string name
        string username UK
        string password_hash
        enum role
        string phone
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }
    
    Vessel {
        string id PK
        string name UK
        int capacity
        enum status
        date document_expiry_date
        timestamptz created_at
        timestamptz updated_at
    }
    
    Route {
        string id PK
        string origin
        string destination
        int fare
        timestamptz created_at
        timestamptz updated_at
    }
    
    Schedule {
        string id PK
        string route_id FK
        string departure_time
        int voyage_number
        enum direction
        timestamptz created_at
        timestamptz updated_at
    }
    
    Voyage {
        string id PK
        date date
        int voyage_number
        string vessel_id FK
        string driver_id FK
        boolean is_dummy
        timestamptz created_at
        timestamptz updated_at
    }
    
    VoyageCrew {
        string id PK
        string voyage_id FK
        string user_id FK
        boolean is_recorder
        boolean is_dummy
        timestamptz created_at
        timestamptz updated_at
    }
    
    Trip {
        string id PK
        string voyage_id FK
        string schedule_id FK
        date date
        timestamptz actual_departure
        timestamptz actual_arrival
        text issue_notes
        string driver_filled_by FK
        timestamptz driver_filled_at
        int passenger_count
        string crew_filled_by FK
        timestamptz crew_filled_at
        enum completeness_status
        enum verification_status
        string verified_by FK
        timestamptz verified_at
        text verification_notes
        timestamptz cancelled_at
        string cancelled_by FK
        text cancellation_reason
        boolean is_dummy
        timestamptz created_at
        timestamptz updated_at
    }
    
    Expense {
        string id PK
        string trip_id FK
        enum type
        decimal liters
        int amount
        text description
        text receipt_photo_path
        string created_by FK
        string voided_by FK
        timestamptz voided_at
        boolean is_dummy
        timestamptz created_at
        timestamptz updated_at
    }
    
    Revenue {
        string id PK
        string trip_id FK
        int amount
        string source
        boolean is_dummy
        timestamptz created_at
        timestamptz updated_at
    }
    
    MaintenanceRecord {
        string id PK
        string vessel_id FK
        date date
        string service_type
        int cost
        text description
        string source_trip_id FK
        boolean is_dummy
        timestamptz created_at
        timestamptz updated_at
    }
    
    Prediction {
        string id PK
        date target_date
        string schedule_id FK
        int predicted_passengers
        decimal predicted_fuel_liters
        string method
        boolean is_dummy
        timestamptz created_at
        timestamptz updated_at
    }
    
    AuditLog {
        string id PK
        string user_id FK
        string action
        string entity
        string entity_id
        json metadata
        timestamptz timestamp
        timestamptz created_at
        timestamptz updated_at
    }
```

### Penjelasan Kardinalitas

Setiap entitas harus terkait dengan aktivitas pada BPMN to-be dan kebutuhan fungsional. Entitas yang tidak digunakan oleh proses mana pun dihapus.

**Kardinalitas berdasarkan aturan bisnis:**

- **Satu User dapat mengemudikan banyak Voyage**, sehingga diperlukan entitas Voyage untuk menyimpan penugasan harian.
- **Satu Voyage terdiri dari dua Trip** (berangkat dan pulang), maka kardinalitas Voyage ke Trip adalah one-to-many.
- **Satu Trip dapat memiliki banyak Expense**, karena dalam satu perjalanan bisa terjadi beberapa pengeluaran (BBM, perbaikan darurat, dll).
- **Detail Expense disimpan per trip**, sehingga Owner dapat memverifikasi setiap trip secara independen tanpa menunggu trip lainnya selesai.

---

## Kamus Data

Susun kamus data untuk setiap entitas. Contoh untuk entitas User, Vessel, Route, Schedule, Voyage, VoyageCrew, Trip, Expense, Revenue, MaintenanceRecord, Prediction, dan AuditLog:

### Entitas: **User**

| Atribut        | Tipe Data       | Format                | Key | Wajib Diisi | Keterangan                                      |
|----------------|-----------------|-----------------------|-----|-------------|-------------------------------------------------|
| id             | String (CUID)   | —                     | PK  | Ya          | Dibuat otomatis                                 |
| name           | String          | VARCHAR(100)          | —   | Ya          | Nama lengkap pengguna                           |
| username       | String          | VARCHAR(50)           | UK  | Ya          | Username untuk login (unik)                     |
| password_hash  | String          | —                     | —   | Ya          | Hash bcrypt dari password                       |
| role           | Enum            | owner / sopir / abk   | —   | Ya          | Peran pengguna dalam sistem                     |
| phone          | String          | VARCHAR(20)           | —   | Tidak       | Nomor telepon kontak                            |
| active         | Boolean         | —                     | —   | Ya          | Status aktif (default: true)                    |
| created_at     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —   | Ya          | Dibuat otomatis saat insert                     |
| updated_at     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —   | Ya          | Diperbarui otomatis saat update                 |

### Entitas: **Vessel**

| Atribut              | Tipe Data       | Format                     | Key | Wajib Diisi | Keterangan                                      |
|----------------------|-----------------|----------------------------|-----|-------------|-------------------------------------------------|
| id                   | String (CUID)   | —                          | PK  | Ya          | Dibuat otomatis                                 |
| name                 | String          | VARCHAR(100)               | UK  | Ya          | Nama kapal (unik)                               |
| capacity             | Integer         | —                          | —   | Ya          | Kapasitas penumpang                             |
| status               | Enum            | aktif / perawatan          | —   | Ya          | Status operasional kapal                        |
| document_expiry_date | Date            | YYYY-MM-DD                 | —   | Ya          | Tanggal kadaluarsa dokumen kapal                |
| created_at           | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z      | —   | Ya          | Dibuat otomatis                                 |
| updated_at           | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z      | —   | Ya          | Diperbarui otomatis                             |

### Entitas: **Route**

| Atribut     | Tipe Data       | Format                | Key | Wajib Diisi | Keterangan                                      |
|-------------|-----------------|-----------------------|-----|-------------|-------------------------------------------------|
| id          | String (CUID)   | —                     | PK  | Ya          | Dibuat otomatis                                 |
| origin      | String          | VARCHAR(100)          | —   | Ya          | Lokasi keberangkatan                            |
| destination | String          | VARCHAR(100)          | —   | Ya          | Lokasi tujuan                                   |
| fare        | Integer         | —                     | —   | Tidak       | Tarif per penumpang (Rupiah)                    |
| created_at  | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —   | Ya          | Dibuat otomatis                                 |
| updated_at  | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —   | Ya          | Diperbarui otomatis                             |

**Constraint:** Kombinasi (origin, destination) harus unik.

### Entitas: **Schedule**

| Atribut        | Tipe Data       | Format                     | Key       | Wajib Diisi | Keterangan                                      |
|----------------|-----------------|----------------------------|-----------|-------------|-------------------------------------------------|
| id             | String (CUID)   | —                          | PK        | Ya          | Dibuat otomatis                                 |
| route_id       | String (CUID)   | —                          | FK ke Route | Ya        | Referensi ke rute                               |
| departure_time | String          | HH:MM                      | —         | Ya          | Waktu keberangkatan terjadwal                   |
| voyage_number  | Integer         | —                          | —         | Ya          | Nomor pelayaran (1 atau 2)                      |
| direction      | Enum            | berangkat / pulang         | —         | Ya          | Arah perjalanan                                 |
| created_at     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z      | —         | Ya          | Dibuat otomatis                                 |
| updated_at     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z      | —         | Ya          | Diperbarui otomatis                             |

**Constraint:** Kombinasi (route_id, voyage_number, direction) harus unik.

### Entitas: **Voyage**

| Atribut       | Tipe Data       | Format                | Key           | Wajib Diisi | Keterangan                                      |
|---------------|-----------------|-----------------------|---------------|-------------|-------------------------------------------------|
| id            | String (CUID)   | —                     | PK            | Ya          | Dibuat otomatis                                 |
| date          | Date            | YYYY-MM-DD            | —             | Ya          | Tanggal pelayaran                               |
| voyage_number | Integer         | —                     | —             | Ya          | Nomor pelayaran (1 atau 2)                      |
| vessel_id     | String (CUID)   | —                     | FK ke Vessel  | Tidak       | Kapal yang ditugaskan (null = belum ditugaskan) |
| driver_id     | String (CUID)   | —                     | FK ke User    | Tidak       | Sopir yang ditugaskan                           |
| is_dummy      | Boolean         | —                     | —             | Ya          | Penanda data dummy/seed (default: false)        |
| created_at    | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —             | Ya          | Dibuat otomatis                                 |
| updated_at    | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —             | Ya          | Diperbarui otomatis                             |

**Constraint:** Kombinasi (date, voyage_number) harus unik.

### Entitas: **VoyageCrew**

| Atribut     | Tipe Data       | Format                | Key           | Wajib Diisi | Keterangan                                      |
|-------------|-----------------|-----------------------|---------------|-------------|-------------------------------------------------|
| id          | String (CUID)   | —                     | PK            | Ya          | Dibuat otomatis                                 |
| voyage_id   | String (CUID)   | —                     | FK ke Voyage  | Ya          | Referensi ke pelayaran                          |
| user_id     | String (CUID)   | —                     | FK ke User    | Ya          | Referensi ke ABK                                |
| is_recorder | Boolean         | —                     | —             | Ya          | Penanda ABK pencatat (default: false)           |
| is_dummy    | Boolean         | —                     | —             | Ya          | Penanda data dummy/seed                         |
| created_at  | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —             | Ya          | Dibuat otomatis                                 |
| updated_at  | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —             | Ya          | Diperbarui otomatis                             |

**Constraint:** Kombinasi (voyage_id, user_id) harus unik. Relasi many-to-many antara Voyage dan User (peran ABK).

### Entitas: **Trip**

| Atribut              | Tipe Data       | Format                                   | Key             | Wajib Diisi | Keterangan                                      |
|----------------------|-----------------|------------------------------------------|-----------------|-------------|-------------------------------------------------|
| id                   | String (CUID)   | —                                        | PK              | Ya          | Dibuat otomatis                                 |
| voyage_id            | String (CUID)   | —                                        | FK ke Voyage    | Ya          | Referensi ke pelayaran                          |
| schedule_id          | String (CUID)   | —                                        | FK ke Schedule  | Ya          | Referensi ke jadwal                             |
| date                 | Date            | YYYY-MM-DD                               | —               | Ya          | Tanggal trip (sama dengan voyage.date)          |
| actual_departure     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Tidak       | Waktu keberangkatan aktual                      |
| actual_arrival       | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Tidak       | Waktu kedatangan aktual                         |
| issue_notes          | Text            | —                                        | —               | Tidak       | Catatan masalah selama trip                     |
| driver_filled_by     | String (CUID)   | —                                        | FK ke User      | Tidak       | Sopir yang mengisi laporan                      |
| driver_filled_at     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Tidak       | Waktu pengisian laporan sopir                   |
| passenger_count      | Integer         | —                                        | —               | Tidak       | Jumlah penumpang aktual                         |
| crew_filled_by       | String (CUID)   | —                                        | FK ke User      | Tidak       | ABK yang mengisi laporan                        |
| crew_filled_at       | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Tidak       | Waktu pengisian laporan ABK                     |
| completeness_status  | Enum            | belum / sebagian / lengkap               | —               | Ya          | Status kelengkapan laporan                      |
| verification_status  | Enum            | menunggu / terverifikasi / dikembalikan / dibatalkan | — | Ya          | Status verifikasi Owner                         |
| verified_by          | String (CUID)   | —                                        | FK ke User      | Tidak       | Owner yang memverifikasi                        |
| verified_at          | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Tidak       | Waktu verifikasi                                |
| verification_notes   | Text            | —                                        | —               | Tidak       | Catatan Owner saat verifikasi/pengembalian      |
| cancelled_at         | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Tidak       | Waktu pembatalan trip                           |
| cancelled_by         | String (CUID)   | —                                        | FK ke User      | Tidak       | Owner yang membatalkan                          |
| cancellation_reason  | Text            | —                                        | —               | Tidak       | Alasan pembatalan trip                          |
| is_dummy             | Boolean         | —                                        | —               | Ya          | Penanda data dummy/seed                         |
| created_at           | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Ya          | Dibuat otomatis                                 |
| updated_at           | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z                    | —               | Ya          | Diperbarui otomatis                             |

**Constraint:** Kombinasi (voyage_id, schedule_id) harus unik. Trip yang sudah terverifikasi tidak dapat diubah lagi kecuali dibuka kembali oleh Owner.

### Entitas: **Expense**

| Atribut            | Tipe Data       | Format                | Key          | Wajib Diisi | Keterangan                                      |
|--------------------|-----------------|-----------------------|--------------|-------------|-------------------------------------------------|
| id                 | String (CUID)   | —                     | PK           | Ya          | Dibuat otomatis                                 |
| trip_id            | String (CUID)   | —                     | FK ke Trip   | Ya          | Referensi ke trip                               |
| type               | Enum            | bbm / lainnya         | —            | Ya          | Jenis pengeluaran                               |
| liters             | Decimal(10,2)   | —                     | —            | Tidak       | Jumlah liter (khusus untuk BBM)                 |
| amount             | Integer         | —                     | —            | Ya          | Jumlah uang (Rupiah)                            |
| description        | Text            | —                     | —            | Tidak       | Deskripsi pengeluaran                           |
| receipt_photo_path | Text            | —                     | —            | Tidak       | Path file foto nota                             |
| created_by         | String (CUID)   | —                     | FK ke User   | Ya          | ABK yang mencatat pengeluaran                   |
| voided_by          | String (CUID)   | —                     | FK ke User   | Tidak       | Owner yang membatalkan pengeluaran              |
| voided_at          | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —            | Tidak       | Waktu pembatalan (soft delete)                  |
| is_dummy           | Boolean         | —                     | —            | Ya          | Penanda data dummy/seed                         |
| created_at         | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —            | Ya          | Dibuat otomatis                                 |
| updated_at         | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —            | Ya          | Diperbarui otomatis                             |

**Constraint:** Pengeluaran yang sudah diverifikasi (trip.verification_status = terverifikasi) dapat dibatalkan dengan soft delete (voided_at != null).

### Entitas: **Revenue**

| Atribut    | Tipe Data       | Format                | Key          | Wajib Diisi | Keterangan                                      |
|------------|-----------------|-----------------------|--------------|-------------|-------------------------------------------------|
| id         | String (CUID)   | —                     | PK           | Ya          | Dibuat otomatis                                 |
| trip_id    | String (CUID)   | —                     | FK ke Trip   | Ya          | Referensi ke trip                               |
| amount     | Integer         | —                     | —            | Ya          | Jumlah pendapatan (Rupiah)                      |
| source     | String          | VARCHAR(50)           | —            | Ya          | Sumber pendapatan (default: "penumpang")        |
| is_dummy   | Boolean         | —                     | —            | Ya          | Penanda data dummy/seed                         |
| created_at | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —            | Ya          | Dibuat otomatis                                 |
| updated_at | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —            | Ya          | Diperbarui otomatis                             |

**Keterangan:** Revenue dihitung otomatis dari `passenger_count × route.fare` saat ABK mengisi laporan trip.

### Entitas: **MaintenanceRecord**

| Atribut        | Tipe Data       | Format                | Key           | Wajib Diisi | Keterangan                                      |
|----------------|-----------------|-----------------------|---------------|-------------|-------------------------------------------------|
| id             | String (CUID)   | —                     | PK            | Ya          | Dibuat otomatis                                 |
| vessel_id      | String (CUID)   | —                     | FK ke Vessel  | Ya          | Kapal yang diperbaiki                           |
| date           | Date            | YYYY-MM-DD            | —             | Ya          | Tanggal perawatan                               |
| service_type   | String          | VARCHAR(100)          | —             | Ya          | Jenis perawatan                                 |
| cost           | Integer         | —                     | —             | Ya          | Biaya perawatan (Rupiah)                        |
| description    | Text            | —                     | —             | Tidak       | Deskripsi detail perawatan                      |
| source_trip_id | String (CUID)   | —                     | FK ke Trip    | Tidak       | Trip yang memicu perawatan (opsional)           |
| is_dummy       | Boolean         | —                     | —             | Ya          | Penanda data dummy/seed                         |
| created_at     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —             | Ya          | Dibuat otomatis                                 |
| updated_at     | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —             | Ya          | Diperbarui otomatis                             |

### Entitas: **Prediction**

| Atribut                | Tipe Data       | Format                | Key             | Wajib Diisi | Keterangan                                      |
|------------------------|-----------------|-----------------------|-----------------|-------------|-------------------------------------------------|
| id                     | String (CUID)   | —                     | PK              | Ya          | Dibuat otomatis                                 |
| target_date            | Date            | YYYY-MM-DD            | —               | Ya          | Tanggal target prediksi                         |
| schedule_id            | String (CUID)   | —                     | FK ke Schedule  | Ya          | Jadwal yang diprediksi                          |
| predicted_passengers   | Integer         | —                     | —               | Ya          | Prediksi jumlah penumpang                       |
| predicted_fuel_liters  | Decimal(10,2)   | —                     | —               | Ya          | Prediksi konsumsi BBM (liter)                   |
| method                 | String          | VARCHAR(50)           | —               | Ya          | Metode prediksi (misal: "moving_average")       |
| is_dummy               | Boolean         | —                     | —               | Ya          | Penanda data dummy/seed                         |
| created_at             | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —               | Ya          | Dibuat otomatis                                 |
| updated_at             | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —               | Ya          | Diperbarui otomatis                             |

**Constraint:** Kombinasi (target_date, schedule_id, method) harus unik untuk menghindari duplikasi prediksi.

### Entitas: **AuditLog**

| Atribut   | Tipe Data       | Format                | Key         | Wajib Diisi | Keterangan                                      |
|-----------|-----------------|-----------------------|-------------|-------------|-------------------------------------------------|
| id        | String (CUID)   | —                     | PK          | Ya          | Dibuat otomatis                                 |
| user_id   | String (CUID)   | —                     | FK ke User  | Ya          | Pengguna yang melakukan aksi                    |
| action    | String          | VARCHAR(100)          | —           | Ya          | Jenis aksi (CREATE, UPDATE, DELETE, VERIFY, dll)|
| entity    | String          | VARCHAR(100)          | —           | Ya          | Nama entitas yang terpengaruh                   |
| entity_id | String (CUID)   | —                     | —           | Ya          | ID entitas yang terpengaruh                     |
| metadata  | JSON            | —                     | —           | Tidak       | Data tambahan (payload, perubahan, dll)         |
| timestamp | Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —           | Ya          | Waktu aksi dilakukan                            |
| created_at| Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —           | Ya          | Dibuat otomatis (duplikat dari timestamp)       |
| updated_at| Timestamp (TZ)  | YYYY-MM-DD HH:MM:SS Z | —           | Ya          | Diperbarui otomatis                             |

**Keterangan:** AuditLog mencatat semua aksi penting untuk keperluan audit dan pelacakan.

---

## Alur Data Sesuai BPMN To-Be

Setiap entitas terkait langsung dengan aktivitas pada BPMN to-be:

1. **Perencanaan** (BPMN: Owner mengelola jadwal)
   - Owner membuat/mengedit **Route** dan **Schedule**
   - Sistem generate **Voyage** otomatis setiap hari berdasarkan Schedule aktif

2. **Penugasan** (BPMN: Owner menugaskan kapal & pekerja)
   - Owner menugaskan **Vessel**, **User** (sopir), dan **VoyageCrew** (ABK) ke **Voyage**

3. **Operasional** (BPMN: Sopir & ABK mengisi laporan)
   - Sopir mengisi **Trip** (waktu keberangkatan/tiba, catatan masalah)
   - ABK pencatat mengisi **Expense** (BBM, lainnya) dengan foto nota
   - Sistem hitung **Revenue** otomatis dari `passenger_count × fare`

4. **Verifikasi** (BPMN: Owner memverifikasi atau mengembalikan laporan)
   - Owner memverifikasi **Trip** → `verification_status = terverifikasi` (data terkunci)
   - Jika ada kesalahan, Owner mengembalikan → `verification_status = dikembalikan` (Sopir/ABK bisa perbaiki)
   - Jika trip tidak beroperasi, Owner membatalkan → `verification_status = dibatalkan`

5. **Perawatan** (BPMN: Owner mencatat perawatan kapal)
   - Jika ada masalah dari **Trip**, Owner buat **MaintenanceRecord**
   - **MaintenanceRecord** bisa terkait langsung dengan trip (`source_trip_id`) atau berdiri sendiri

6. **Prediksi** (BPMN: Sistem memprediksi penumpang & BBM)
   - Sistem buat **Prediction** berdasarkan data historis **Trip**
   - Owner melihat prediksi untuk perencanaan stok BBM dan kapasitas kapal

7. **Audit** (BPMN: Semua aksi tercatat)
   - Semua aksi penting (CREATE, UPDATE, DELETE, VERIFY, CANCEL) tercatat di **AuditLog**

---

**Catatan:**
- Semua timestamp menggunakan zona waktu (timestamptz) untuk konsistensi pencatatan lintas perangkat.
- Field `is_dummy` digunakan untuk membedakan data seeding/testing dari data produksi.
- Soft delete diterapkan pada **Expense** (via `voided_at`) untuk menjaga integritas audit trail.
- Primary key menggunakan CUID (Collision-resistant Unique Identifier) untuk keamanan dan distribusi yang lebih baik.

**Generated**: 2026-12-18  
**Source**: `prisma/schema.prisma`  
**Sistem**: Speedboat Internal - Sriwijaya Makarti Jaya
