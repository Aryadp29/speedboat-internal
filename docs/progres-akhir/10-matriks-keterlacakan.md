# Section 10 — Matriks Keterlacakan

**Penanggung jawab utama:** [Bersama]
**Status:** draf kerja. Sel hasil UAT dan indikator baru diisi setelah Section 9
dilaksanakan.

Section ini berfungsi seperti Instrumen 4: membuktikan bahwa tidak ada masalah
yang hilang dan tidak ada fitur yang muncul tiba-tiba.

## 10.1 Matriks masalah ke hasil

| Kode | Aktivitas to-be (6.2)                                                                                                                                    | KF / KNF (6.3)                                                   | Entitas data (7.3)                                                                         | UC / halaman (8.2, 8.5)                                                                                                                                                                                | Kasus uji (8.7)                                                                                  | Hasil UAT (9.1) | Indikator tercapai? (9.2) |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | --------------- | ------------------------- |
| M-01 | T-01 Owner membuka pelayaran; T-02 menugaskan kru; T-03 Sopir mengisi jam; T-04 ABK mengisi laporan; S-01 membuat pelayaran; S-02 menghitung kelengkapan | KF-01, KF-03, KF-05, KF-06, KF-07, KF-08, KF-09; KNF-06          | `users`, `vessels`, `schedules`, `voyages`, `voyage_crew`, `trips`, `expenses`, `revenues` | UC-01, UC-03, UC-05, UC-06, UC-07, UC-08, UC-09; `/login`, `/owner/vessels`, `/owner/schedules`, `/owner/voyages`, `/owner/voyages/[id]`, `/sopir`, `/sopir/voyages/[id]`, `/abk`, `/abk/voyages/[id]` | TC-01, TC-07, TC-08, TC-09, TC-10, TC-11, TC-12, TC-13, TC-14, TC-15, TC-16, TC-33               | `[BELUM]`       | `[BELUM]`                 |
| M-02 | T-05 Owner memeriksa; T-06 keputusan; S-03 mengunci dan audit; S-07 mencatat audit                                                                       | KF-01, KF-02, KF-10, KF-11, KF-12, KF-17; KNF-01, KNF-03, KNF-04 | `users`, `trips`, `expenses`, `audit_logs`                                                 | UC-01, UC-02, UC-10, UC-11, UC-12, UC-17; `/login`, `/owner/users`, `/owner/verifications`, `/owner/voyages/[id]`                                                                                      | TC-01, TC-02, TC-03, TC-04, TC-05, TC-06, TC-17, TC-18, TC-19, TC-20, TC-21, TC-22, TC-29, TC-31 | `[BELUM]`       | `[BELUM]`                 |
| M-03 | T-05 memeriksa; T-06 memutuskan; S-04 menyusun laporan; S-05 mengeluarkan trip batal                                                                     | KF-04, KF-09, KF-12, KF-14, KF-15; KNF-05                        | `routes`, `trips`, `expenses`, `revenues`, `maintenance_records`                           | UC-04, UC-09, UC-12, UC-14, UC-15; `/owner/routes`, `/abk/voyages/[id]`, `/owner/verifications`, `/owner`, `/owner/reports`                                                                            | TC-08, TC-14, TC-21, TC-22, TC-25, TC-26, TC-27, TC-34                                           | `[BELUM]`       | `[BELUM]`                 |
| M-04 | T-03 Sopir mencatat kendala; T-07 Owner mencatat perawatan; S-07 audit                                                                                   | KF-08, KF-13, KF-15                                              | `trips`, `vessels`, `maintenance_records`                                                  | UC-08, UC-13, UC-15; `/sopir/voyages/[id]`, `/owner/maintenance`, `/owner/maintenance/new`, `/owner/maintenance/[id]`, `/owner/reports`                                                                | TC-12, TC-23, TC-24, TC-26                                                                       | `[BELUM]`       | `[BELUM]`                 |
| M-05 | T-08 Owner memakai prediksi; S-06 menghasilkan prediksi dan evaluasi                                                                                     | KF-09, KF-15, KF-16                                              | `predictions`, `schedules`, `trips`, `expenses`                                            | UC-09, UC-15, UC-16; `/abk/voyages/[id]`, `/owner/reports`, `/owner/predictions`                                                                                                                       | TC-14, TC-26, TC-28                                                                              | `[BELUM]`       | `[BELUM]`                 |

Pemetaan ke Instrumen 3: `M-01` = K1 dan K2, `M-02` = K3, `M-03` = K3,
sedangkan `M-04` dan `M-05` tidak memiliki kandidat pada Instrumen 3. Keduanya
diperlakukan sebagai fitur pendukung dan wajib disebut pada keterbatasan 9.5
(lihat `04-mitra-dan-instrumen.md` §4.6 dan `05-masalah-dan-ruang-lingkup.md`
§5.2.1). Baris M-04/M-05 karena itu belum dapat dipakai untuk membuktikan
keterlacakan masalah mitra; yang terbukti melalui Instrumen 3 adalah K1–K3.

## 10.2 Matriks kelengkapan KF Wajib

Setiap KF Wajib harus memiliki use case, halaman, kasus uji, dan skenario UAT.
Tabel ini adalah daftar periksa utama sebelum laporan dikumpulkan.

| KF    | Nama                        | UC    | Halaman                                            | TC           | UAT    | Status kelengkapan                                           |
| ----- | --------------------------- | ----- | -------------------------------------------------- | ------------ | ------ | ------------------------------------------------------------ |
| KF-01 | Autentikasi dan sesi        | UC-01 | `/login`, `/`                                      | TC-01–TC-04  | UAT-01 | Lengkap; UAT belum                                           |
| KF-02 | Kelola akun dan role        | UC-02 | `/owner/users`, `/new`, `/[id]`                    | TC-05, TC-06 | UAT-02 | Lengkap; UAT belum                                           |
| KF-03 | Kelola kapal                | UC-03 | `/owner/vessels`, `/new`, `/[id]`                  | TC-07        | UAT-03 | Lengkap; UAT belum                                           |
| KF-04 | Kelola rute                 | UC-04 | `/owner/routes`, `/new`, `/[id]`                   | TC-08        | UAT-04 | Lengkap; UAT belum                                           |
| KF-05 | Kelola jadwal               | UC-05 | `/owner/schedules`, `/new`, `/[id]`                | TC-08        | UAT-05 | Lengkap; UAT belum                                           |
| KF-06 | Pelayaran harian otomatis   | UC-06 | `/owner/voyages`                                   | TC-09        | UAT-06 | Lengkap; UAT belum                                           |
| KF-07 | Penugasan kru               | UC-07 | `/owner/voyages/[id]`                              | TC-10, TC-11 | UAT-07 | Lengkap; UAT belum                                           |
| KF-08 | Laporan sopir               | UC-08 | `/sopir`, `/sopir/voyages/[id]`                    | TC-12, TC-13 | UAT-08 | Lengkap; UAT belum                                           |
| KF-09 | Laporan ABK dan pengeluaran | UC-09 | `/abk`, `/abk/voyages/[id]`                        | TC-14–TC-16  | UAT-09 | Lengkap; UAT belum                                           |
| KF-10 | Verifikasi dan penguncian   | UC-10 | `/owner/verifications`, `/owner/voyages/[id]`      | TC-17, TC-18 | UAT-10 | Lengkap; UAT belum                                           |
| KF-11 | Pengembalian laporan        | UC-11 | `/owner/verifications`, `/owner/voyages/[id]`      | TC-19, TC-20 | UAT-11 | Lengkap; UAT belum                                           |
| KF-12 | Pembatalan trip             | UC-12 | `/owner/voyages/[id]`                              | TC-21, TC-22 | UAT-12 | Lengkap; UAT belum                                           |
| KF-13 | Riwayat perawatan           | UC-13 | `/owner/maintenance`, `/new`, `/[id]`              | TC-23, TC-24 | UAT-13 | Lengkap; UAT belum                                           |
| KF-14 | Dasbor Owner                | UC-14 | `/owner`                                           | TC-25        | UAT-14 | Lengkap; UAT belum                                           |
| KF-15 | Laporan terverifikasi       | UC-15 | `/owner/reports`                                   | TC-26, TC-27 | UAT-15 | Lengkap; UAT belum                                           |
| KF-16 | Prediksi dan evaluasi       | UC-16 | `/owner/predictions`                               | TC-28        | UAT-16 | Lengkap; UAT belum                                           |
| KF-17 | Jejak audit                 | UC-17 | Tidak ada halaman khusus; diperiksa lewat database | TC-29        | UAT-17 | Lengkap: `metadata` menyimpan konteks aksi (A-04); UAT belum |

Sel kosong pada tabel ini hanya boleh berupa **UAT belum** dan **indikator
belum**. Tidak boleh ada KF Wajib yang tidak memiliki UC, halaman, atau TC.

## 10.3 Fitur dan penjelasan kode masalah

| Fitur                                 | Kode masalah   | Penjelasan                                                                         |
| ------------------------------------- | -------------- | ---------------------------------------------------------------------------------- |
| Login dan role                        | M-02           | Prasyarat agar data hanya diakses pihak berwenang                                  |
| Master data akun, kapal, rute, jadwal | M-01, M-03     | Prasyarat operasional dan sumber tarif laporan                                     |
| Pelayaran otomatis                    | M-01           | Menghapus pembuatan catatan manual                                                 |
| Penugasan kru                         | M-01, M-02     | Menentukan siapa yang berhak mengisi dan diverifikasi                              |
| Laporan sopir dan ABK                 | M-01           | Menggantikan catatan lisan                                                         |
| Foto nota                             | M-01, M-02     | Bukti biaya dan dasar verifikasi                                                   |
| Pembatalan pengeluaran                | M-02, M-03     | Menjaga total biaya tanpa menghapus bukti                                          |
| Verifikasi dan penguncian             | M-02           | Data final tidak dapat diubah diam-diam                                            |
| Pengembalian laporan                  | M-02           | Koreksi tetap memiliki jejak dan alasan                                            |
| Pembatalan trip                       | M-02, M-03     | Trip tidak beroperasi tidak dihitung sebagai laporan belum lengkap atau pendapatan |
| Riwayat perawatan                     | M-04           | Menyimpan biaya dan tautan kendala                                                 |
| Dasbor dan laporan                    | M-03           | Rekap otomatis dari data terverifikasi                                             |
| Prediksi                              | M-05           | Perencanaan berbasis riwayat                                                       |
| Audit log                             | M-02           | Menjawab siapa dan kapan                                                           |
| Health check, backup, CSP             | KNF-01, KNF-07 | Kebutuhan nonfungsional; tidak menambah fitur bisnis                               |

Tidak ada fitur aplikasi yang tidak memiliki kode masalah atau KNF. Jika dalam
review ditemukan fitur seperti itu, hapus atau jelaskan alasannya di sini.

## 10.4 Penjelasan sel yang belum terisi

| Sel                            | Alasan                                                   | Tindakan                                                                          |
| ------------------------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Kolom Hasil UAT                | UAT belum dilaksanakan                                   | Jalankan 9.1, isi Diterima/Diterima dengan catatan/Ditolak                        |
| Kolom Indikator tercapai       | Baseline dan pengukuran ulang belum ada                  | Ukur baseline sebelum go-live, lalu ukur ulang setelah 1–2 minggu                 |
| KF-17 halaman                  | Audit diperiksa lewat database, belum ada halaman khusus | `metadata` sudah terisi; jika mitra membutuhkan tampilan, tambahkan halaman audit |
| KNF-03, KNF-05, KNF-08, KNF-09 | Pengujian belum dijalankan                               | Jalankan metode pada 8.7.3 dan lampirkan bukti                                    |

## 10.5 Konsistensi yang sudah diperiksa

- Aktor BPMN to-be (Owner, Sopir, ABK, Sistem) sama dengan aktor use case.
- Setiap entitas ERD dipakai oleh minimal satu KF dan satu aktivitas to-be.
- Setiap KF Wajib memiliki halaman aplikasi, kecuali KF-17 yang bersifat lintas
  sistem dan dijelaskan pada 10.4.
- Kode `M`, `KF`, `KNF`, `UC`, `TC`, dan `UAT` tidak bertabrakan.
- Fitur pembatalan trip dipetakan ke M-02 dan M-03, bukan fitur tambahan tanpa
  dasar.
- KNF memiliki ukuran pada 6.3.2 dan metode uji pada 8.7.3.

Pemeriksaan akhir wajib dilakukan setelah UAT: jika ada KF yang ditolak mitra,
ubah KF, halaman, TC, dan UAT secara bersamaan. Jangan hanya mengubah satu
tabel.
