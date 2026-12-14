# Progres Akhir Capstone — Berkas Kerja

Direktori ini berisi draf Section 4–11, kerangka laporan BAB I–V, dan template
bukti sesuai panduan **Progres Akhir Capstone Project_20261**. Data mitra sudah
diringkas pada [`04-mitra-dan-instrumen.md`](04-mitra-dan-instrumen.md), tetapi
bukti bertanda tangan, persetujuan, dan pengukuran lapangan belum ada. Bagian
yang masih menunggu mitra ditandai secara eksplisit.

## 1. Status dokumen

| Section | Berkas                                                                   | Status awal       | Bukti yang masih kurang                                                            |
| ------- | ------------------------------------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------- |
| 4       | [`04-mitra-dan-instrumen.md`](04-mitra-dan-instrumen.md)                 | Data mitra terisi | Transkrip bertanda tangan, tanggal observasi, jawaban Instrumen 1b untuk M-04/M-05 |
| 5       | [`05-masalah-dan-ruang-lingkup.md`](05-masalah-dan-ruang-lingkup.md)     | Draf lengkap      | Notulen 5.4, baseline indikator, bukti M-04/M-05                                   |
| 6       | [`06-proses-bisnis-dan-kebutuhan.md`](06-proses-bisnis-dan-kebutuhan.md) | Draf lengkap      | Validasi mitra 6.4                                                                 |
| 7       | [`07-data.md`](07-data.md)                                               | Draf lengkap      | Data nyata satu periode untuk 7.2, definisi indikator yang disepakati              |
| 8       | [`08-aplikasi-dan-pengujian.md`](08-aplikasi-dan-pengujian.md)           | Draf lengkap      | Tautan repo, tautan aplikasi, tangkapan layar, hasil KNF, SUS                      |
| 9       | [`09-validasi-dan-serah-terima.md`](09-validasi-dan-serah-terima.md)     | Kerangka          | Lembar UAT bertanda tangan, pengukuran setelah penggunaan, berita acara            |
| 10      | [`10-matriks-keterlacakan.md`](10-matriks-keterlacakan.md)               | Draf lengkap      | Hasil UAT dan status indikator                                                     |
| 11      | [`11-manajemen-proyek.md`](11-manajemen-proyek.md)                       | Sebagian terisi   | Tanggal realisasi, logbook bimbingan, pemetaan commit per anggota                  |

Berkas pendukung:

| Berkas                                                                                                         | Isi                                                                  |
| -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [`laporan/README.md`](laporan/README.md)                                                                       | Kerangka penulisan BAB I–V, format, peta isi, dan lampiran wajib     |
| [`bpmn/README.md`](bpmn/README.md)                                                                             | Berkas BPMN 2.0, gambar PNG/SVG, dan keputusan pemodelan             |
| [`12-checklist-kesesuaian.md`](12-checklist-kesesuaian.md)                                                     | Checklist 149 persyaratan panduan: status, bukti, blocker, prioritas |
| [`template/lembar-uat.md`](template/lembar-uat.md)                                                             | Lembar UAT 17 skenario dan tanda tangan                              |
| [`template/kuesioner-sus.md`](template/kuesioner-sus.md)                                                       | Kuesioner SUS, perhitungan, dan pengamatan tugas                     |
| [`template/notulen-validasi.md`](template/notulen-validasi.md)                                                 | Notulen 5.4/6.4 dan pernyataan persetujuan                           |
| [`template/berita-acara-serah-terima.md`](template/berita-acara-serah-terima.md)                               | Berita acara dan checklist serah terima                              |
| [`template/lembar-baseline-indikator.md`](template/lembar-baseline-indikator.md)                               | Baseline dan pengukuran ulang I-01–I-13                              |
| [`bukti/README.md`](bukti/README.md)                                                                           | Struktur folder bukti dan aturan privasi                             |
| [`bukti/01-instrumen/instrumen-1b-wawancara-susulan.md`](bukti/01-instrumen/instrumen-1b-wawancara-susulan.md) | Draf pertanyaan susulan M-04/M-05; belum diisi                       |

## 2. Aturan kode

Kode mengikuti panduan agar dapat diperiksa dosen:

- `M-01` … `M-05`: kandidat masalah. `M-01`–`M-03` selaras dengan K1–K3 pada
  Instrumen 3; `M-04` dan `M-05` adalah fitur pendukung yang belum punya bukti
  instrumen (lihat `04-mitra-dan-instrumen.md` §4.6).
- `KF-01` … `KF-17`: kebutuhan fungsional.
- `KNF-01` … `KNF-09`: kebutuhan nonfungsional.
- `UC-01` … `UC-17`: use case, selaras satu-satu dengan KF.
- `TC-01` … `TC-35`: kasus uji black-box.
- `UAT-01` … `UAT-17`: skenario UAT, satu per KF Wajib.
- `UB-01` …: umpan balik mitra, diisi setelah UAT.
- `I-01` … `I-13`: indikator keberhasilan pada 5.3 dan 9.2.

Penomoran `UC` sengaja dibuat sama dengan `KF` agar keterlacakan tidak ambigu.
Jika mitra menambah kebutuhan baru, tambahkan kode baru; jangan menomori ulang.

## 3. Penanda placeholder

| Penanda              | Arti                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `[PERLU DATA MITRA]` | Harus diisi dari Instrumen 1–4, notulen, UAT, atau pengukuran nyata. Tidak boleh dikarang. |
| `[PERLU DATA TIM]`   | Identitas tim, tautan repo, tautan aplikasi, jadwal, atau logbook.                         |
| `[BELUM DIUKUR]`     | Pengukuran belum dilakukan; isi metode dan target, hasil menyusul.                         |
| `[PERLU KONFIRMASI]` | Keputusan kerja yang harus disetujui PIC mitra atau dosen.                                 |

## 4. Hasil audit aplikasi terhadap panduan

Audit dilakukan pada 25 halaman, 10 modul fitur, 27 berkas unit test
(150 test), dan 10 spec E2E (38 skenario). Temuan yang memengaruhi kelulusan
Section 8–10:

| Kode | Temuan                                                                              | Dampak                                            | Tindakan                                                                                                                                                                                       |
| ---- | ----------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A-01 | Commit belum dipisah per anggota dan belum ada URL aplikasi                         | 8.6 baru terpenuhi sebagian                       | **Sebagian selesai 14 Des 2026**: repositori publik `https://github.com/Aryadp29/speedboat-internal`; petakan commit ke anggota dan catat URL deploy                                           |
| A-02 | Instrumen 1–4 dan artefak mitra belum terdokumentasi di repositori                  | 5.4, 9.1, 9.4 tidak sah                           | **Sebagian selesai 13 Des 2026**: Instrumen 1–3 dan artefak A1/A2 dipindahkan ke `04-mitra-dan-instrumen.md` dan `bukti/02-observasi/`; transkrip bertanda tangan dan notulen 5.4 masih kurang |
| A-03 | Baseline indikator belum diukur                                                     | 5.3 dan 9.2 tidak dapat dibandingkan              | Ukur sebelum go-live; baseline tidak dapat diukur ulang setelah proses berubah                                                                                                                 |
| A-04 | `audit_logs` hanya menyimpan aksi, entitas, dan ID; tidak ada nilai sebelum/sesudah | KNF-04 dan M-02 hanya terpenuhi sebagian          | **Selesai 12 Des 2026**: kolom `metadata` JSONB ditambahkan dan diisi pada aksi kritis; lihat `bukti/07-pengujian/2026-12-12-perbaikan-a04-a06.md`                                             |
| A-05 | Rate limit login disimpan di memori proses                                          | KNF-01 terbatas pada satu instance                | Dokumentasikan; pindahkan ke Redis bila multi-instance                                                                                                                                         |
| A-06 | Nominal pengeluaran, liter BBM, dan tarif tidak memiliki `CHECK` di database        | Integritas data bergantung pada validasi aplikasi | **Selesai 12 Des 2026**: 11 `CHECK` constraint ditambahkan dan diuji menolak nilai negatif; lihat `bukti/07-pengujian/2026-12-12-perbaikan-a04-a06.md`                                         |
| A-07 | `routes.fare` nullable; pendapatan dapat bernilai 0 tanpa peringatan keras          | M-03 berisiko menghasilkan laporan menyesatkan    | Wajibkan tarif saat rute dipakai, atau tampilkan peringatan di laporan                                                                                                                         |
| A-08 | `users.phone` tidak unik                                                            | Data pengguna dapat duplikat                      | Tetapkan aturan unik atau validasi saat input                                                                                                                                                  |
| A-09 | Pengujian usability/SUS belum dilakukan                                             | 8.7 belum lengkap                                 | Jalankan SUS dengan 3–5 pengguna mitra, laporkan per pengguna                                                                                                                                  |
| A-10 | BPMN pada dokumen ini berupa diagram alur Mermaid, bukan BPMN 2.0                   | 6.1–6.2 berisiko dinilai tidak sesuai notasi      | **Selesai 13 Des 2026**: lima berkas `.bpmn` dan gambar PNG/SVG ditambahkan; lihat `bpmn/README.md`                                                                                            |
| A-11 | Pembatalan trip bersifat final, belum ada pemulihan                                 | Keterbatasan 9.5                                  | Sudah didokumentasikan; jelaskan prosedur administratif                                                                                                                                        |
| A-12 | Belum ada ekspor CSV/Excel                                                          | Keterbatasan 9.5                                  | Nyatakan di luar ruang lingkup atau tambahkan sebelum UAT                                                                                                                                      |
| A-13 | Prediksi belum memperhitungkan hari libur, cuaca, lonjakan                          | Keterbatasan 9.5                                  | Sudah didokumentasikan                                                                                                                                                                         |
| A-14 | Dasbor pekerja hanya menampilkan tugas hari ini                                     | Keterbatasan 9.5                                  | Sudah didokumentasikan                                                                                                                                                                         |
| A-15 | Logbook bimbingan dan pemetaan kontribusi per anggota belum tersedia                | Section 11 dan rubrik profesionalisme             | **Sebagian selesai 13 Des 2026**: nama, NIM, dan peminatan terisi di 11.2; logbook dan bukti kontribusi masih kurang                                                                           |
| A-16 | Next.js 16.4.3 terkena advisory keamanan moderate                                   | Risiko keamanan runtime                           | **Selesai 12 Des 2026**: upgrade ke Next.js 16.5.1; lihat `bukti/07-pengujian/2026-12-12-upgrade-next-16.5.1.md`                                                                               |

Temuan A-04, A-06, A-10, dan A-16 sudah diperbaiki dan diverifikasi pada 12–13
Desember 2026. Temuan A-07 dan A-08 masih berupa temuan rancangan yang dapat
diverifikasi langsung dari `prisma/schema.prisma`. Temuan A-01, A-02, A-03, A-09,
dan A-15 bersifat administratif dan wajib diselesaikan sebelum pengumpulan.

## 5. Checklist bukti sebelum dikumpulkan

- [ ] Instrumen 1–4 asli dan sudah ditandatangani (salinan sudah ada di `04-mitra-dan-instrumen.md`).
- [x] Tabel prioritas 5.2 diisi jawaban mitra (pertanyaan 30–31), bukan usulan tim.
- [ ] Notulen persetujuan ruang lingkup 5.4.
- [x] BPMN as-is dan to-be format BPMN 2.0 (`.bpmn`) beserta gambar PNG/SVG.
- [ ] Data nyata satu periode untuk pemeriksaan kualitas 7.2 (disamarkan).
- [x] Artefak observasi A1/A2 tersedia di `bukti/02-observasi/`.
- [ ] ERD final konsisten dengan `prisma/schema.prisma`.
- [x] Tautan repositori publik pada 8.6.
- [ ] Tautan aplikasi daring pada 8.6.
- [ ] Tangkapan layar setiap halaman pada 8.5.
- [x] Hasil `npm run check` dan `npm run test:e2e` terlampir.
- [ ] Hasil pengukuran KNF dan SUS per pengguna.
- [ ] Lembar UAT bertanda tangan pengguna mitra.
- [ ] Bukti baseline dan pengukuran ulang indikator.
- [ ] Berita acara serah terima dan daftar hadir pelatihan.
- [ ] Logbook bimbingan minimal 8 pertemuan.
- [ ] Data pribadi pada laporan dan tangkapan layar disamarkan.

Rincian status setiap persyaratan, termasuk bukti, blocker, dan prioritas, ada
pada [`12-checklist-kesesuaian.md`](12-checklist-kesesuaian.md).

## 6. Pemetaan ke laporan akhir

| Bab laporan                             | Diisi dari                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------------- |
| BAB I 1.1 Latar Belakang                | Section 2 dan ringkasan 5.2                                                      |
| BAB I 1.2 Rumusan Masalah               | 5.3                                                                              |
| BAB I 1.3 Tujuan                        | 5.3                                                                              |
| BAB I 1.4 Batasan                       | 5.3                                                                              |
| BAB III 3.1 Metode Identifikasi Masalah | Section 1, 3, 4 dan 5.1                                                          |
| BAB III 3.2 Metode Pemecahan Masalah    | 8.1                                                                              |
| BAB III 3.3 Langkah Perancangan         | 5–9 dan 11.1                                                                     |
| BAB IV 4.1 Hasil Perancangan            | 6, 7, 8.2–8.6                                                                    |
| BAB IV 4.2 Hasil Pengujian              | 8.7, 9.1, 9.2                                                                    |
| BAB IV 4.3 Pembahasan                   | 9.3, 9.5, 10                                                                     |
| BAB V 5.1 Kesimpulan                    | Jawaban setiap rumusan masalah                                                   |
| BAB V 5.2 Saran                         | 9.5                                                                              |
| Lampiran                                | Logbook, kontribusi, bukti 5.4, UAT, serah terima, tangkapan layar, kode, manual |

## 7. Cara merender diagram

Diagram Mermaid dipakai untuk tinjauan cepat di Git. Render melalui pratinjau
Markdown yang mendukung Mermaid, atau tempel blok diagram ke
<https://mermaid.live>. Untuk laporan cetak, gunakan gambar PNG/SVG di
[`bpmn/gambar/`](bpmn/gambar/) dan berkas BPMN 2.0 di [`bpmn/`](bpmn/README.md).
Bila proses berubah, perbarui BPMN 2.0 terlebih dahulu, lalu samakan Mermaid.
