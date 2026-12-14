# Section 11 — Manajemen Proyek dan Kontribusi Anggota

**Penanggung jawab utama:** [Bersama]
**Status:** kerangka. Nama anggota, tanggal, dan realisasi wajib diisi tim.
Jangan menyalin rencana sebagai realisasi.

## 11.1 Rencana dan realisasi kerja

Gantt di bawah adalah **rencana indikatif** satu semester. Tanggal pasti
disesuaikan dengan kalender akademik dan logbook. Kolom realisasi diisi setelah
tahap selesai.

```mermaid
gantt
  title Rencana kerja Progres Akhir (tanggal indikatif)
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  todayMarker off

  section Analisis masalah
  Instrumen 1-4 dan observasi      :a1, 2026-08-03, 10d
  Fishbone dan prioritas masalah   :a2, after a1, 5d
  Persetujuan ruang lingkup 5.4    :a3, after a2, 3d

  section Perancangan
  BPMN as-is dan to-be             :b1, 2026-08-21, 10d
  Validasi proses dan KF           :b2, after b1, 4d
  ERD kamus data dan visualisasi   :b3, 2026-09-04, 10d
  Use case arsitektur dan UI UX    :b4, 2026-09-18, 10d

  section Implementasi
  Auth master data dan pelayaran   :c1, 2026-09-28, 21d
  Laporan kru dan pengeluaran      :c2, after c1, 14d
  Verifikasi pengembalian batal    :c3, 2026-11-02, 10d
  Perawatan dasbor laporan prediksi:c4, after c3, 14d

  section Pengujian
  Unit dan integrasi               :d1, 2026-11-26, 5d
  E2E dan KNF                      :d2, after d1, 5d
  Perbaikan temuan                 :d3, after d2, 4d

  section Validasi dan laporan
  UAT dan pengukuran indikator     :e1, 2026-12-09, 5d
  Serah terima dan pelatihan       :e2, after e1, 2d
  Draf laporan dan presentasi      :e3, 2026-12-16, 5d
```

| Tahap                   | Rencana            | Realisasi          | Selisih            | Penyebab           | Penyesuaian        |
| ----------------------- | ------------------ | ------------------ | ------------------ | ------------------ | ------------------ |
| Analisis masalah        | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Perancangan proses      | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Perancangan data        | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Perancangan aplikasi    | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Implementasi inti       | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Implementasi verifikasi | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Implementasi analitik   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Pengujian               | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| UAT                     | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Serah terima            | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |

Setiap keterlambatan harus dijelaskan dengan penyebab nyata, bukan “kendala
waktu”. Contoh yang dapat diterima: “menunggu data mitra selama 10 hari” atau
“migrasi Prisma 7 ditunda karena mengubah driver”.

## 11.2 Kontribusi anggota

Isi satu baris per anggota. Peminatan mengikuti tiga peran panduan: SIA, DTA,
PSI. Jika anggota merangkap, tulis dua baris atau jelaskan pembagiannya.

| Nama                      | NIM         | Peminatan | Tanggung jawab                                                             | Luaran yang dihasilkan                            | Bukti                                                |
| ------------------------- | ----------- | --------- | -------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------- |
| Bunga Robi’ah Al-adawiyah | 23041450107 | PSI1      | Analisis proses as-is dan to-be, fishbone, BPMN, KF/KNF, validasi mitra    | BPMN, tabel KF/KNF, ringkasan instrumen           | Section 4, 6.1–6.3; `bpmn/`                          |
| Arya Dwi Pangga           | 23041450106 | DTA       | Inventaris dan kualitas data, ERD, kamus data, visualisasi, pengujian data | ERD, kamus data, temuan 7.2, skrip uji constraint | Section 7.1–7.4; `prisma/`; `scripts/`               |
| Alda Dwi Agustina         | 23041450117 | PSI2      | Arsitektur, rancangan antarmuka, implementasi, pengujian, KNF              | Kode, unit test, E2E, hasil KNF                   | Section 8; `src/`; `tests/`; `bukti/07-pengujian/`   |
| Bunga, Arya, Alda         | —           | Bersama   | UAT, pengukuran indikator, serah terima, laporan                           | Lembar UAT, pengukuran, berita acara              | Section 9; `bukti/09-uat/`, `bukti/11-serah-terima/` |

Sumber nama, NIM, dan peminatan: dokumen Progres 1 Tabel 1 dan Tabel 4. Catatan:
dokumen mitra memakai pembagian **PSI1, PSI2, DTA** dan menempatkan analisis
proses bisnis pada Bunga (PSI1). Panduan menyebut peran SIA, DTA, dan PSI.
Pembagian ini perlu dikonfirmasi ke dosen pembimbing agar tidak dianggap tidak
memiliki penanggung jawab SIA.

Bukti kontribusi harus dapat diperiksa dosen: potongan laporan, berkas, riwayat
commit, atau notulen. Jangan hanya menulis “mengerjakan aplikasi”. Repositori
sudah memiliki remote di `https://github.com/Aryadp29/speedboat-internal`, tetapi
riwayat commit belum dipetakan ke anggota karena seluruh commit masih memakai
satu identitas penulis.

Contoh pemetaan commit ke anggota:

| Anggota            | Commit/PR          | Berkas utama                | KF           |
| ------------------ | ------------------ | --------------------------- | ------------ |
| `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `src/features/verification` | KF-10–KF-12  |
| `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `src/features/reports`      | KF-14, KF-15 |
| `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `src/features/predictions`  | KF-16        |

## 11.3 Catatan pertemuan

### 11.3.1 Logbook bimbingan

Minimal 8 pertemuan, termasuk minimal 3 pada tahap implementasi dan pengujian.
Setiap entri ditandatangani perwakilan tim dan dosen pembimbing. Format mengikuti
Lampiran C panduan.

| No  | Tanggal            | Agenda             | Arahan dosen       | Tindak lanjut      | Tanda tangan |
| --- | ------------------ | ------------------ | ------------------ | ------------------ | ------------ |
| 1   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |
| 2   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |
| 3   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |
| 4   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |
| 5   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |
| 6   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |
| 7   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |
| 8   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |              |

### 11.3.2 Pertemuan dengan mitra

| Tanggal              | Pihak yang hadir     | Agenda                             | Keputusan            | Tindak lanjut        | Bukti                |
| -------------------- | -------------------- | ---------------------------------- | -------------------- | -------------------- | -------------------- |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | Validasi masalah dan ruang lingkup | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | Validasi BPMN dan KF               | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | Demo prototipe                     | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | UAT                                | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | Pelatihan dan serah terima         | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |

Gunakan template `template/notulen-validasi.md` agar catatan konsisten.

## 11.4 Risiko dan pengendalian

| Risiko                                     | Dampak                             | Pengendalian                                         | Status             |
| ------------------------------------------ | ---------------------------------- | ---------------------------------------------------- | ------------------ |
| Data mitra terlambat                       | Baseline dan 7.2 tidak dapat diisi | Minta data sejak awal; gunakan satu periode terbatas | `[PERLU DATA TIM]` |
| Mitra sulit dihubungi saat validasi        | BPMN dan KF tidak disetujui        | Jadwalkan slot tetap; siapkan ringkasan satu halaman | `[PERLU DATA TIM]` |
| Perangkat/sinyal mitra terbatas            | KNF-06 dan UAT gagal               | Uji di perangkat mitra; sediakan mode hemat data     | `[PERLU DATA TIM]` |
| Perubahan ruang lingkup mendadak           | Fitur di luar M-01–M-05            | Catat sebagai usulan; setujui hanya jika masuk 5.3   | `[PERLU DATA TIM]` |
| Bukti UAT hilang                           | 9.1 tidak sah                      | Simpan salinan di dua tempat; pindai hari yang sama  | `[PERLU DATA TIM]` |
| Anggota tidak dapat membuktikan kontribusi | Nilai individu turun               | Commit sejak awal; catat pembagian tugas             | `[PERLU DATA TIM]` |

## 11.5 Hubungan dengan bab laporan

| Bagian laporan                          | Diisi dari                    |
| --------------------------------------- | ----------------------------- |
| BAB III 3.3 Langkah-langkah perancangan | 11.1 dan diagram alir tahapan |
| Lampiran kontribusi anggota             | 11.2                          |
| Lampiran logbook                        | 11.3.1                        |
| Catatan pertemuan mitra                 | 11.3.2                        |

Realisasi jadwal pada 11.1 harus konsisten dengan tanggal pada logbook dan
lembar UAT. Jika berbeda, jelaskan selisihnya, jangan mengubah salah satunya
agar terlihat cocok.
