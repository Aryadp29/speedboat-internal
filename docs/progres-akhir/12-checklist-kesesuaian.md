# Checklist Kesesuaian Progres Akhir

**Tanggal penilaian:** 13 Desember 2026 (pemeriksaan ulang; penilaian awal 12
Desember 2026)
**Sumber acuan:** `Progres Akhir Capstone Project_20261.pdf`
**Cakupan:** ketentuan umum, Section 5–11, penyusunan laporan BAB I–V,
luaran yang dikumpulkan, daftar periksa sebelum dikumpulkan, dan rubrik.

Dokumen ini adalah alat kendali, bukan pengganti laporan. Setiap baris
menjelaskan satu persyaratan panduan, statusnya, bukti yang sudah ada, hal yang
masih memblokir, dan prioritas tindakan. Status hanya boleh dinaikkan setelah
bukti benar-benar ada dan dapat diperiksa dosen.

## 1. Cara membaca checklist

### 1.1 Status

| Status          | Arti                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------- |
| `Selesai`       | Artefak ada, lengkap, dan dapat diperiksa pada lokasi yang dicantumkan.                  |
| `Sebagian`      | Struktur atau draf sudah ada, tetapi masih ada bagian wajib yang kosong atau belum sah.  |
| `Belum`         | Artefak belum ada atau belum dapat dinilai karena belum dibuat.                          |
| `Belum diukur`  | Metode dan target sudah ada, tetapi pengukuran belum dilakukan sehingga hasil belum ada. |
| `Tidak berlaku` | Persyaratan tidak relevan untuk proyek ini dan alasannya dijelaskan.                     |

### 1.2 Prioritas

| Prioritas | Arti                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `P0`      | Wajib sebelum laporan dikumpulkan; jika tidak ada, bagian terkait dinilai tidak sah. |
| `P1`      | Wajib untuk kelengkapan dan nilai penuh, tetapi tidak selalu menghambat pengumpulan. |
| `P2`      | Perbaikan mutu, konsistensi, atau tindak lanjut setelah kebutuhan utama terpenuhi.   |

### 1.3 Ringkasan snapshot

Angka berikut dihitung dari seluruh berkas Markdown di `docs/progres-akhir/`
pada 12 Desember 2026, sebelum checklist ini dibuat. Penanda `[PERLU DATA …]`
tidak berubah pada pemeriksaan ulang 13 Desember 2026 karena tidak ada data
mitra atau tim baru yang masuk.

| Penanda yang dihitung           | Jumlah |
| ------------------------------- | -----: |
| Data mitra yang belum tersedia  |    151 |
| Data tim yang belum tersedia    |    137 |
| Status belum                    |     43 |
| Pengukuran yang belum dilakukan |     41 |
| Keputusan yang perlu konfirmasi |      2 |

Angka tersebut menunjukkan bahwa kekurangan terbesar bukan pada kode, melainkan
pada bukti lapangan dan artefak administratif. Rincian status checklist ada pada
bagian 3.

### 1.4 Kesimpulan kesesuaian

**Status keseluruhan: belum sangat sesuai.**

Kekuatan utama proyek:

- KF-01–KF-17 sudah diimplementasikan dan terhubung ke use case, halaman, dan
  kasus uji.
- 27 berkas unit/integration test dengan 150 test lulus (`npm run check`,
  13 Desember 2026).
- 38 skenario E2E lulus pada proyek `chromium` dan 38 lulus pada proyek
  `mobile-chromium` (Pixel 7) dalam 3,1 menit.
- Pemeriksaan 360×800 pada 14 halaman (owner, sopir, ABK) menunjukkan 0 px
  luapan horizontal; tabel lebar memakai gulir di dalam kontainer.
- Audit metadata dan 11 `CHECK` constraint database sudah diterapkan dan diuji.
- Next.js sudah diperbarui ke 16.5.1 untuk menutup advisory keamanan.
- ERD, kamus data, arsitektur, use case, activity, dan sequence diagram tersedia.
- BPMN 2.0 as-is dan to-be sudah ada, tervalidasi sintaks, dan memiliki gambar
  PNG/SVG.

Yang membuat belum sangat sesuai:

- Instrumen 1–4 sudah tersedia dan diringkas pada `04-mitra-dan-instrumen.md`,
  tetapi transkrip bertanda tangan, notulen persetujuan 5.4, data nyata satu
  periode, UAT, SUS, baseline, dan pengukuran indikator belum ada.
- BPMN 2.0 as-is operasional dan pelaporan sudah dicocokkan dengan Instrumen 1–2;
  as-is perawatan/perencanaan dan seluruh to-be belum divalidasi mitra.
- M-04 dan M-05 belum punya dasar Instrumen 3 sehingga berisiko dinilai di luar
  ruang lingkup (lihat 5.2.1).
- Fishbone M-01–M-05 masih berupa mindmap Mermaid, belum berbentuk tulang ikan.
- KNF-03, KNF-05, KNF-08, dan KNF-09 belum diukur; TC-34 dan TC-35 belum diuji.
- Tangkapan layar, user manual, dan tautan aplikasi daring belum ada; repositori
  kode sudah publik di §8.6, tetapi commit belum dipetakan ke anggota.
- Logbook bimbingan, bukti kontribusi per anggota, berita acara serah terima, dan
  laporan BAB I–V belum selesai. Nama dan NIM anggota sudah terisi di 11.2.

### 1.5 Riwayat pemeriksaan

| Tanggal     | Tindakan                                                                                                                   | Hasil                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 12 Des 2026 | Penilaian awal 143 butir terhadap PDF panduan                                                                              | 53 selesai, 37 sebagian, 48 belum, 5 belum diukur                                          |
| 13 Des 2026 | Pemeriksaan ulang: menjalankan ulang `npm run check`, E2E `mobile-chromium`, membaca ulang PDF, dan mencocokkan tiap butir | BPMN 2.0 selesai; 6 butir yang belum tercakup ditambahkan; beberapa status bukti dikoreksi |
| 13 Des 2026 | Data mitra dari dokumen Progres 1 dimasukkan ke Section 4, 5, 6, 7, dan 11; BPMN as-is dilabeli ulang dan divalidasi ulang | 4 butir naik dari `Belum` ke `Sebagian`; rekap menjadi 55/46/45/3                          |

Pemeriksaan ulang 13 Desember 2026 menemukan tiga jenis koreksi:

1. **Kenaikan status karena bukti ternyata sudah ada.** TC-30/KNF-02 (nota
   lintas pengguna) sudah diuji pada `tests/e2e/expenses.spec.ts`, dan DDL sudah
   tersedia pada berkas migrasi.
2. **Koreksi angka.** Kamus data memuat 12 tabel, bukan 11.
3. **Butir yang belum tercakup.** Enam persyaratan panduan belum punya baris
   sendiri dan ditambahkan sebagai `KU-10`, `KU-11`, `S7-18`, `S9-15`, `L-12`,
   dan `O-11`. Peta bukti kriteria rubrik ditambahkan pada bagian 2.12.

---

## 2. Checklist per persyaratan

### 2.1 Ketentuan umum

| Kode  | Persyaratan                                                                                 | Status   | Bukti                                                            | Blocker                                              | Prioritas |
| ----- | ------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------- | ---------------------------------------------------- | --------- |
| KU-01 | Laporan akhir berupa satu laporan kelompok dengan sistematika BAB I–V                       | Sebagian | `laporan/README.md` memuat kerangka BAB I–V                      | Laporan belum ditulis                                | P0        |
| KU-02 | Kode identitas M, KF, KNF, UC, TC, dan UB dipakai konsisten                                 | Selesai  | `README.md` §2; kode dipakai di Section 5–10                     | —                                                    | P1        |
| KU-03 | Setiap keputusan dapat ditelusuri ke kandidat masalah Instrumen 3                           | Sebagian | `10-matriks-keterlacakan.md` §10.1                               | Instrumen 3 belum ada                                | P0        |
| KU-04 | Setiap Section memiliki penanggung jawab utama SIA, DTA, PSI, atau Bersama                  | Selesai  | Awal setiap berkas Section 5–11                                  | —                                                    | P1        |
| KU-05 | Data pribadi pada laporan, tangkapan layar, dan video disamarkan                            | Sebagian | Aturan privasi di `bukti/README.md`; foto A1/A2 tersedia         | Wajah pada foto dan tangkapan layar belum disamarkan | P0        |
| KU-06 | Hasil dan capaian dilaporkan apa adanya, termasuk yang gagal atau belum tercapai            | Selesai  | Catatan eksplisit pada `08-aplikasi-dan-pengujian.md` §8.7       | —                                                    | P1        |
| KU-07 | Pertanyaan, fitur, atau perubahan ruang lingkup setelah Progres 1 diberi tanda              | Sebagian | `docs/DECISIONS.md` mencatat keputusan, bukan penanda di laporan | Laporan belum ditulis                                | P1        |
| KU-08 | Fitur yang tidak memiliki kode masalah dihapus atau dijelaskan alasannya                    | Selesai  | `10-matriks-keterlacakan.md` §10.3                               | —                                                    | P1        |
| KU-09 | Laporan mengikuti format Bab V.A: A4, Times New Roman 12, spasi 1,5, margin 3 cm, penomoran | Belum    | Aturan format sudah dicatat di `laporan/README.md`               | Laporan belum dibuat                                 | P0        |
| KU-10 | Penjelasan tambahan di bawah tabel memberi informasi baru, bukan mengulang isi tabel        | Sebagian | Catatan tambahan pada Section 5–10                               | Setiap catatan belum diaudit satu per satu           | P2        |
| KU-11 | Kendala setiap capaian yang belum tercapai dicantumkan                                      | Sebagian | Format kendala ada di §9.5 dan `laporan/README.md`               | Capaian belum diukur                                 | P0        |

### 2.2 Section 5 — Penetapan masalah dan ruang lingkup

| Kode  | Persyaratan                                                                            | Status       | Bukti                                                                                     | Blocker                                                                 | Prioritas |
| ----- | -------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------- |
| S5-01 | Satu diagram fishbone untuk setiap kandidat masalah M-01–M-05                          | Sebagian     | `05-masalah-dan-ruang-lingkup.md` §5.1.1–§5.1.5 (lima diagram)                            | Diagram masih `mindmap` Mermaid; bentuk tulang ikan belum dibuat        | P1        |
| S5-02 | Setiap penyebab didukung bukti Instrumen 1-4, bukan dugaan tim                         | Sebagian     | Instrumen 1-2 mengisi bukti M-01..M-03 di 5.1; draf Instrumen 1b di `bukti/01-instrumen/` | M-04 dan M-05 belum punya jawaban Instrumen 1b (draf belum diisi)       | P0        |
| S5-03 | Penyebab yang dapat dan tidak dapat ditangani aplikasi ditandai                        | Selesai      | Kolom “Dapat ditangani aplikasi?” pada §5.1                                               | —                                                                       | P1        |
| S5-04 | Tabel 5.2 menilai dampak, frekuensi, prioritas mitra, kelayakan, dan keputusan         | Sebagian     | 5.2 diisi prioritas dari jawaban 30-31 dan keputusan K1-K3                                | Mitra belum memberi peringkat untuk kelima kandidat                     | P0        |
| S5-05 | Prioritas masalah diambil dari pertanyaan 31-32 Instrumen 3                            | Sebagian     | Instrumen 1 nomor 30-31: pencatatan pembayaran dan setoran sebagai prioritas utama        | Instrumen mitra memakai penomoran 1-33 dan tidak memeringkat M-02..M-05 | P0        |
| S5-06 | Setiap masalah diputuskan Diselesaikan atau Tidak diselesaikan beserta alasan          | Sebagian     | §5.2 memuat keputusan “Diselesaikan (usulan)”                                             | Belum disetujui mitra                                                   | P0        |
| S5-07 | Rumusan masalah diturunkan dari masalah yang diselesaikan                              | Selesai      | §5.3.1 memuat lima rumusan masalah                                                        | —                                                                       | P1        |
| S5-08 | Setiap tujuan menjawab satu rumusan masalah, menyebut kode M, dan memenuhi SMART       | Sebagian     | §5.3.2 memuat tabel SMART                                                                 | Target dan waktu belum disepakati                                       | P1        |
| S5-09 | Ruang lingkup menyebut proses, pengguna, dan batasan yang tidak dikerjakan             | Selesai      | §5.3.3                                                                                    | —                                                                       | P1        |
| S5-10 | Indikator keberhasilan memuat baseline, target, dan cara mengukur                      | Sebagian     | §5.3.4 memuat I-01–I-13                                                                   | Baseline dan target belum disepakati                                    | P0        |
| S5-11 | Baseline diukur sebelum aplikasi dipakai                                               | Belum diukur | `template/lembar-baseline-indikator.md` tersedia                                          | Data mitra                                                              | P0        |
| S5-12 | Masalah, tujuan, ruang lingkup, dan indikator disetujui PIC mitra sebelum pengembangan | Belum        | §5.4 memuat ringkasan kesepakatan; tanda tangan PIC belum ada                             | Persetujuan bertanda tangan                                             | P0        |
| S5-13 | Bukti persetujuan 5.4 berupa notulen bertanda tangan atau tangkapan layar persetujuan  | Belum        | Folder `bukti/04-persetujuan/` belum ada                                                  | Data mitra                                                              | P0        |

### 2.3 Section 6 — Analisis dan perancangan proses bisnis

| Kode  | Persyaratan                                                                     | Status   | Bukti                                                                                 | Blocker                                      | Prioritas |
| ----- | ------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------- | -------------------------------------------- | --------- |
| S6-01 | BPMN as-is dibuat untuk setiap proses yang dijelaskan pada Section 1            | Selesai  | `bpmn/Process_AsIs_*.bpmn`; `bukti/06-bpmn/2026-12-13-validasi-bpmn.md`               | —                                            | P0        |
| S6-02 | Pemetaan peran setiap aktor pada proses as-is                                   | Selesai  | Lane dan tabel aktor pada §6.1                                                        | —                                            | P1        |
| S6-03 | Text annotation kode masalah pada aktivitas tempat masalah terjadi              | Selesai  | Anotasi `N01`–`N12` pada `bpmn/Process_AsIs_*.bpmn`                                   | —                                            | P1        |
| S6-04 | BPMN as-is sesuai hasil observasi Instrumen 2                                   | Sebagian | §6.1.1–6.1.2 cocok dengan Instrumen 1–2; §6.1.3–6.1.4 belum                           | Belum divalidasi mitra (6.4)                 | P0        |
| S6-05 | Tabel aktivitas, aktor, media/dokumen, kode masalah, dan bukti                  | Sebagian | §6.1 terisi untuk A-01–A-07 dan B-01–B-06; C/D bertanda `[BELUM ADA BUKTI INSTRUMEN]` | Bukti untuk perawatan dan perencanaan        | P0        |
| S6-06 | Perubahan besar atau kecil dinilai dengan ketentuan panduan                     | Selesai  | §6.2 menyatakan perubahan besar dan alasannya                                         | —                                            | P1        |
| S6-07 | BPMN to-be digambar lengkap karena perubahan besar                              | Selesai  | `bpmn/Process_ToBe_Operasional.bpmn`                                                  | —                                            | P0        |
| S6-08 | Aktivitas yang berubah, dihapus, atau baru ditandai dengan warna atau anotasi   | Sebagian | Anotasi `N13`/`N14` dan tabel perubahan 6.2.1                                         | Penandaan warna belum ada; anotasi sudah ada | P1        |
| S6-09 | Aktivitas yang dijalankan aplikasi digambarkan sebagai system task              | Selesai  | `serviceTask` S-01–S-07 pada `bpmn/Process_ToBe_Operasional.bpmn`                     | —                                            | P1        |
| S6-10 | Proses to-be realistis terhadap perangkat, internet, dan SDM mitra              | Sebagian | Dibatasi oleh KNF-06 dan L-13                                                         | Belum divalidasi mitra                       | P1        |
| S6-11 | Tabel perubahan aktivitas as-is menjadi to-be beserta kode masalah              | Selesai  | §6.2.1                                                                                | —                                            | P1        |
| S6-12 | Setiap KF menyebut aktor, sumber, dan prioritas Wajib/Sebaiknya/Opsional        | Selesai  | §6.3.1 memuat KF-01–KF-17                                                             | —                                            | P1        |
| S6-13 | Setiap KNF memiliki ukuran yang dapat diuji                                     | Sebagian | §6.3.2 memuat KNF-01–KNF-09 dengan ukuran                                             | Hasil pengukuran belum ada                   | P1        |
| S6-14 | Validasi BPMN dan KF kepada mitra dicatat tanggal, peserta, koreksi, dan revisi | Belum    | §6.4 masih berupa tabel kosong                                                        | Data mitra                                   | P0        |
| S6-15 | Hasil revisi 6.4 diteruskan kepada DTA dan PSI                                  | Belum    | Belum ada catatan serah terima internal                                               | Data mitra                                   | P1        |
| S6-16 | BPMN as-is dan to-be diekspor ke berkas BPMN 2.0 (`.bpmn`) dan gambar           | Selesai  | `bpmn/*.bpmn`, `bpmn/gambar/*.png`, `bpmn/gambar/*.svg`                               | —                                            | P0        |

### 2.4 Section 7 — Analisis dan pemodelan data

| Kode  | Persyaratan                                                                       | Status   | Bukti                                                         | Blocker                                                    | Prioritas |
| ----- | --------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------- | ---------------------------------------------------------- | --------- |
| S7-01 | Inventaris data disusun dari Instrumen 1 pertanyaan 16–20 dan KF 6.3              | Sebagian | `07-data.md` §7.1 memakai jawaban 16–20                       | Format saat ini untuk sebagian data masih `[BELUM DIDATA]` | P1        |
| S7-02 | Inventaris menyebut sumber, format, pencatat, lokasi, dan pengguna                | Selesai  | Tabel §7.1                                                    | —                                                          | P1        |
| S7-03 | Pemeriksaan kualitas memakai data nyata minimal satu periode                      | Belum    | §7.2.1 dan Instrumen 1b Bagian C menyediakan struktur tabel   | Data mitra                                                 | P0        |
| S7-04 | Tabel 7.2 memuat jenis masalah, contoh temuan, jumlah, dan penanganan             | Sebagian | §7.2.1 sudah berupa daftar periksa; angka menunggu data       | Data mitra satu periode                                    | P0        |
| S7-05 | Pembersihan data lama dibedakan dari aturan validasi agar masalah tidak terulang  | Selesai  | Dua kolom terpisah pada §7.2.1                                | —                                                          | P1        |
| S7-06 | Aturan validasi 7.2 diteruskan ke implementasi basis data 8.4                     | Selesai  | §8.4 memuat unique, not null, tipe, dan `CHECK`               | —                                                          | P1        |
| S7-07 | ERD memuat entitas, atribut, relasi, kardinalitas, dan identifier/key             | Selesai  | Diagram ERD §7.3                                              | —                                                          | P1        |
| S7-08 | Satu notasi ERD dipakai konsisten di seluruh laporan                              | Selesai  | Crow's Foot pada §7.3                                         | —                                                          | P1        |
| S7-09 | Setiap entitas terkait aktivitas BPMN to-be dan KF                                | Selesai  | §10.5 dan tabel pemetaan                                      | —                                                          | P1        |
| S7-10 | Alasan setiap kardinalitas dijelaskan berdasarkan aturan bisnis mitra             | Selesai  | §7.3.1                                                        | —                                                          | P1        |
| S7-11 | Kamus data disusun untuk setiap entitas                                           | Selesai  | §7.3.2 memuat 12 tabel (seluruh model)                        | —                                                          | P1        |
| S7-12 | Kebutuhan informasi dan visualisasi diambil dari pertanyaan 22–24 dan 33          | Sebagian | §7.4 memakai jawaban 20–22 dan 33                             | Definisi indikator belum disepakati mitra                  | P1        |
| S7-13 | Definisi setiap indikator disepakati mitra                                        | Belum    | §7.4 menyebut definisi masih perlu disepakati                 | Data mitra                                                 | P0        |
| S7-14 | Jenis grafik sesuai pertanyaan: tren memakai garis, perbandingan memakai batang   | Selesai  | §7.4                                                          | —                                                          | P1        |
| S7-15 | Setiap statistik dapat dihitung dari atribut yang ada di ERD                      | Selesai  | §7.4 dan §10.5                                                | —                                                          | P1        |
| S7-16 | ERD konsisten dengan `prisma/schema.prisma`                                       | Selesai  | `07-data.md` §7.3 dan `prisma/schema.prisma`                  | —                                                          | P1        |
| S7-17 | Data pribadi pada data mitra disamarkan sebelum masuk laporan                     | Sebagian | Aturan privasi §7.1, `bukti/README.md`, kontak PIC disamarkan | Foto A1/A2 belum disamarkan                                | P0        |
| S7-18 | Pekerjaan 7.1–7.2 sejalan dengan data understanding dan data preparation CRISP-DM | Sebagian | Struktur §7.1 inventaris dan §7.2 kualitas data               | Kaitan eksplisit ke CRISP-DM belum ditulis                 | P2        |

### 2.5 Section 8 — Perancangan dan pengembangan aplikasi

| Kode  | Persyaratan                                                                                        | Status       | Bukti                                                                                                      | Blocker                                     | Prioritas |
| ----- | -------------------------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------- |
| S8-01 | Metodologi pengembangan dipilih dengan rujukan Kendall & Kendall atau Pressman                     | Selesai      | `08-aplikasi-dan-pengujian.md` §8.1 (RAD/prototipe)                                                        | —                                           | P1        |
| S8-02 | Alasan pemilihan dikaitkan waktu, umpan balik mitra, dan kejelasan kebutuhan                       | Selesai      | §8.1                                                                                                       | —                                           | P1        |
| S8-03 | Jadwal setiap tahap pengembangan disertakan                                                        | Sebagian     | §8.1.1 memuat jadwal indikatif                                                                             | Tanggal nyata belum ada                     | P1        |
| S8-04 | Untuk metodologi iteratif, KF setiap iterasi disebutkan                                            | Selesai      | §8.1.2                                                                                                     | —                                           | P1        |
| S8-05 | Use case diagram memakai aktor yang sama dengan lane BPMN to-be                                    | Selesai      | §8.2.1                                                                                                     | —                                           | P1        |
| S8-06 | Deskripsi setiap use case memuat kode, nama, aktor, KF, prakondisi, alur, alternatif, pascakondisi | Selesai      | §8.2.2 memuat UC-01–UC-17                                                                                  | —                                           | P1        |
| S8-07 | Activity diagram dibuat untuk alur utama aplikasi                                                  | Selesai      | §8.2.3                                                                                                     | —                                           | P1        |
| S8-08 | Sequence diagram minimal untuk satu alur terpenting                                                | Selesai      | §8.2.4                                                                                                     | —                                           | P1        |
| S8-09 | Aktor UML sama dengan BPMN dan objek data sama dengan entitas ERD                                  | Selesai      | Catatan konsistensi §8.2 dan §10.5                                                                         | —                                           | P1        |
| S8-10 | Diagram arsitektur memuat komponen, hubungan, dan lokasi aplikasi                                  | Selesai      | §8.3                                                                                                       | —                                           | P1        |
| S8-11 | Daftar modul beserta KF yang ditangani                                                             | Selesai      | §8.3.1                                                                                                     | —                                           | P1        |
| S8-12 | Lokasi aplikasi setelah diserahkan dan penanggung biaya operasional dijelaskan                     | Belum        | §8.3.2 masih berisi placeholder                                                                            | Data mitra dan data tim                     | P0        |
| S8-13 | Alasan teknologi dikaitkan kemampuan tim, biaya mitra, dan keterbatasan perangkat                  | Sebagian     | Tabel teknologi §8.3                                                                                       | Keterbatasan perangkat belum diverifikasi   | P1        |
| S8-14 | ERD dipetakan ke tabel fisik dan disertai DDL atau tangkapan layar struktur tabel                  | Selesai      | Tabel pemetaan §8.4; DDL pada `prisma/migrations/20261026114213_init/migration.sql` dan migrasi berikutnya | DDL belum disalin ke lampiran laporan       | P1        |
| S8-15 | Aturan validasi 7.2 diterapkan sebagai unique, not null, dan tipe data                             | Selesai      | §8.4 dan migrasi `20261212000000_audit_metadata_and_checks`                                                | —                                           | P1        |
| S8-16 | Wireframe atau mockup divalidasi kepada mitra sebelum implementasi                                 | Belum        | Tidak ada wireframe atau catatan validasi                                                                  | Data mitra                                  | P0        |
| S8-17 | Istilah mitra dipakai dan langkah input harian dibuat sesedikit mungkin                            | Sebagian     | Prinsip §8.5 dan istilah pada UI                                                                           | Belum divalidasi mitra                      | P1        |
| S8-18 | Dashboard menerapkan rancangan informasi dan visualisasi 7.4                                       | Selesai      | `/owner` dan `/owner/reports`; §7.4                                                                        | —                                           | P1        |
| S8-19 | Tabel halaman memuat pengguna, KF/UC, dan tangkapan layar                                          | Sebagian     | Tabel §8.5 lengkap kecuali tangkapan layar                                                                 | Tangkapan layar belum ada                   | P0        |
| S8-20 | Kode disimpan di GitHub/GitLab dengan riwayat commit setiap anggota dan akses dosen                | Sebagian     | §8.6: `https://github.com/Aryadp29/speedboat-internal` (publik); seluruh commit satu identitas             | Commit belum dipetakan ke anggota           | P0        |
| S8-21 | Tautan aplikasi daring atau petunjuk instalasi disertakan                                          | Sebagian     | Petunjuk instalasi ada di `README.md` dan `docs/OPERATIONS.md`                                             | URL aplikasi belum ada                      | P0        |
| S8-22 | Status setiap KF diisi Selesai, Sebagian, atau Belum beserta catatan                               | Selesai      | §8.6 tabel status KF-01–KF-17                                                                              | —                                           | P1        |
| S8-23 | Pengujian unit dan integrasi dilakukan sebelum black-box                                           | Selesai      | §8.7.1; 27 berkas, 150 test lulus                                                                          | —                                           | P1        |
| S8-24 | Pengujian black-box mencakup setiap KF, skenario normal dan input salah                            | Sebagian     | §8.7.2 TC-01–TC-35; TC-30 lulus (E2E `expenses`), TC-33 lulus (uji 360 px)                                 | TC-34 dan TC-35 belum diukur                | P0        |
| S8-25 | Setiap KNF diuji sesuai ukuran pada 6.3                                                            | Sebagian     | §8.7.3: KNF-01, KNF-02, KNF-06, KNF-07 terukur                                                             | KNF-03, KNF-05, KNF-08, KNF-09 belum diukur | P1        |
| S8-26 | Pengujian usability/SUS dilakukan dengan pengguna mitra dan dilaporkan per pengguna                | Belum diukur | `template/kuesioner-sus.md` tersedia; §8.7.4 masih kosong                                                  | Data mitra                                  | P0        |
| S8-27 | Kasus uji yang gagal dicatat bersama perbaikan dan hasil uji ulang                                 | Sebagian     | Beberapa perbaikan tercatat di `docs/DECISIONS.md`                                                         | Tabel riwayat uji belum ada                 | P1        |
| S8-28 | E2E proyek `mobile-chromium` dijalankan untuk memeriksa responsivitas                              | Selesai      | 38/38 lulus pada Pixel 7 (3,1 menit), 13 Des 2026; `bukti/07-pengujian/2026-12-13-pemeriksaan-ulang.md`    | —                                           | P1        |

### 2.6 Section 9 — Validasi, evaluasi, dan serah terima

| Kode  | Persyaratan                                                                                    | Status       | Bukti                                                 | Blocker                       | Prioritas |
| ----- | ---------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------- | ----------------------------- | --------- |
| S9-01 | UAT dilakukan oleh pengguna nyata dari pihak mitra, bukan anggota tim                          | Belum        | `09-validasi-dan-serah-terima.md` §9.1 masih kerangka | Data mitra                    | P0        |
| S9-02 | Skenario UAT disusun dari KF Wajib dan aktivitas BPMN to-be                                    | Selesai      | UAT-01–UAT-17 pada §9.1 dan `template/lembar-uat.md`  | —                             | P1        |
| S9-03 | Bukti UAT berupa foto/video dan lembar UAT bertanda tangan pengguna                            | Belum        | Folder `bukti/09-uat/` belum ada                      | Data mitra                    | P0        |
| S9-04 | Hasil setiap skenario diisi Diterima, Diterima dengan catatan, atau Ditolak                    | Belum        | Kolom hasil masih kosong                              | Data mitra                    | P0        |
| S9-05 | Indikator 5.3 diukur kembali setelah aplikasi dipakai 1–2 minggu                               | Belum diukur | §9.2 memuat tabel I-01–I-13                           | Data mitra                    | P0        |
| S9-06 | Hasil yang tidak mencapai target dilaporkan beserta penjelasannya                              | Belum        | Belum ada hasil pengukuran                            | Data mitra                    | P0        |
| S9-07 | Umpan balik mitra dicatat dengan kode UB, sumber, tindakan, dan status                         | Sebagian     | Struktur §9.3 dan kode UB-01–UB-05                    | Data mitra                    | P1        |
| S9-08 | Umpan balik yang tidak dikerjakan diberi alasan, misalnya di luar ruang lingkup                | Belum        | Belum ada umpan balik nyata                           | Data mitra                    | P1        |
| S9-09 | Aplikasi, dokumentasi teknis, dan data hasil pemindahan diserahkan                             | Belum        | Checklist §9.4.1 masih kosong                         | Data mitra dan data tim       | P0        |
| S9-10 | Pelatihan singkat dilakukan dan tanggal serta pesertanya dicatat                               | Belum        | Tabel §9.4.2 masih kosong                             | Data mitra                    | P0        |
| S9-11 | Kredensial akun admin diserahkan langsung kepada PIC dan tidak ditulis di laporan              | Belum        | Aturan ada di §9.4.1                                  | Proses serah terima belum ada | P0        |
| S9-12 | Lembar Serah Terima ditandatangani PIC mitra dan perwakilan tim                                | Belum        | `template/berita-acara-serah-terima.md` tersedia      | Data mitra                    | P0        |
| S9-13 | Keterbatasan aplikasi ditulis berdasarkan temuan proyek, bukan saran umum                      | Selesai      | §9.5 memuat L-01–L-13                                 | —                             | P1        |
| S9-14 | Rekomendasi berasal dari temuan dan keterbatasan proyek                                        | Selesai      | §9.5 dan `laporan/README.md` §5.2                     | —                             | P1        |
| S9-15 | Bila masa pakai terlalu singkat, hal itu dinyatakan terbuka dan bagian yang terukur dilaporkan | Belum        | Belum ada masa uji                                    | Data mitra                    | P0        |

### 2.7 Section 10 — Matriks keterlacakan

| Kode   | Persyaratan                                                                                   | Status   | Bukti                              | Blocker                     | Prioritas |
| ------ | --------------------------------------------------------------------------------------------- | -------- | ---------------------------------- | --------------------------- | --------- |
| S10-01 | Matriks menghubungkan M, aktivitas to-be, KF/KNF, entitas, UC/halaman, TC, UAT, dan indikator | Sebagian | `10-matriks-keterlacakan.md` §10.1 | UAT dan indikator belum ada | P0        |
| S10-02 | Setiap masalah berstatus Diselesaikan muncul pada matriks                                     | Selesai  | M-01–M-05 ada di §10.1             | —                           | P1        |
| S10-03 | Setiap KF Wajib muncul pada matriks                                                           | Selesai  | §10.1 dan §10.2                    | —                           | P1        |
| S10-04 | Sel kosong dijelaskan di bawah tabel                                                          | Selesai  | §10.4                              | —                           | P1        |
| S10-05 | Fitur tanpa kode masalah dihapus atau dijelaskan alasannya                                    | Selesai  | §10.3                              | —                           | P1        |
| S10-06 | Aktor BPMN sama dengan aktor use case dan entitas ERD sama dengan tabel basis data            | Selesai  | §10.5                              | —                           | P1        |

### 2.8 Section 11 — Manajemen proyek dan kontribusi anggota

| Kode   | Persyaratan                                                                                    | Status   | Bukti                                                     | Blocker                                    | Prioritas |
| ------ | ---------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------- | ------------------------------------------ | --------- |
| S11-01 | Gantt chart memuat rencana dan realisasi setiap tahap                                          | Sebagian | `11-manajemen-proyek.md` §11.1 memuat rencana             | Realisasi belum ada                        | P0        |
| S11-02 | Setiap keterlambatan dijelaskan penyebab dan penyesuaiannya                                    | Belum    | Kolom realisasi masih kosong                              | Data tim                                   | P1        |
| S11-03 | Tabel kontribusi memuat nama, peminatan, tanggung jawab, luaran, dan bukti                     | Sebagian | 11.2 terisi nama, NIM, peminatan, dan tanggung jawab      | Luaran dan bukti per anggota belum dirinci | P0        |
| S11-04 | Kontribusi setiap anggota dibuktikan dengan riwayat commit, berkas, laporan, atau notulen      | Belum    | Tabel commit masih kosong                                 | Data tim                                   | P0        |
| S11-05 | Logbook bimbingan minimal 8 pertemuan, termasuk 3 pada implementasi/pengujian, bertanda tangan | Belum    | §11.3.1 masih kosong; format Lampiran C belum dilampirkan | Data tim                                   | P0        |
| S11-06 | Pertemuan dengan mitra dicatat tanggal, hadir, agenda, keputusan, dan tindak lanjut            | Belum    | §11.3.2 masih kosong                                      | Data mitra                                 | P0        |
| S11-07 | Risiko proyek dan pengendaliannya dicatat                                                      | Sebagian | §11.4 memuat daftar risiko                                | Status pengendalian belum ada              | P1        |

### 2.9 Penyusunan laporan akhir BAB I–V

| Kode | Persyaratan                                                                                    | Status   | Bukti                                                          | Blocker                                       | Prioritas |
| ---- | ---------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------- | --------------------------------------------- | --------- |
| L-01 | BAB I 1.1 memuat profil mitra, kandidat masalah terbukti, dan alasan pemilihan                 | Sebagian | Profil mitra dan Instrumen 3 di `04-mitra-dan-instrumen.md`    | BAB I belum ditulis; M-04/M-05 belum terbukti | P0        |
| L-02 | BAB I 1.2–1.4 memuat rumusan masalah, tujuan SMART, dan batasan                                | Sebagian | Bahan tersedia di §5.3; belum ditulis sebagai paragraf         | Laporan belum ditulis                         | P0        |
| L-03 | BAB II memuat teori yang benar-benar dipakai dan minimal tiga penelitian terdahulu             | Sebagian | Tabel teori di `laporan/README.md`; penelitian terdahulu belum | Data tim                                      | P0        |
| L-04 | BAB III 3.1–3.3 memuat metode identifikasi, pemecahan, dan langkah perancangan                 | Sebagian | Kerangka dan diagram alir tersedia                             | Instrumen 1–4 dan tanggal                     | P0        |
| L-05 | BAB IV 4.1–4.3 memuat hasil perancangan, pengujian, dan pembahasan                             | Sebagian | Bahan dari Section 6–10 tersedia                               | UAT, indikator, tangkapan layar               | P0        |
| L-06 | BAB V 5.1 menjawab setiap rumusan masalah dan 5.2 memuat saran dari temuan                     | Belum    | Menunggu hasil 9.2                                             | Data mitra                                    | P0        |
| L-07 | Lampiran memuat Instrumen 1–4, bukti 5.4, BPMN, ERD, UAT, SUS, baseline, serah terima, logbook | Belum    | Daftar lampiran di `laporan/README.md`                         | Sebagian besar bukti belum ada                | P0        |
| L-08 | Format penulisan sesuai Bab V.A: kertas, font, spasi, margin, dan penomoran halaman            | Belum    | Aturan dicatat di `laporan/README.md`                          | Laporan belum dibuat                          | P0        |
| L-09 | Halaman judul dan pengesahan mengikuti Lampiran A dan B panduan                                | Belum    | Belum ada berkas laporan                                       | Data tim                                      | P0        |
| L-10 | Draf laporan disetujui dosen pembimbing sebelum UAS                                            | Belum    | Belum ada draf                                                 | Laporan belum ditulis                         | P0        |
| L-11 | Laporan final direvisi setelah UAS dan dikumpulkan satu berkas per kelompok                    | Belum    | Belum ada laporan                                              | Laporan belum ditulis                         | P0        |
| L-12 | BAB IV 4.3 menafsirkan hasil, membandingkan dengan teori, dan tidak mengulang tabel            | Sebagian | Kerangka §4.3 di `laporan/README.md`                           | Laporan belum ditulis                         | P0        |

### 2.10 Luaran yang dikumpulkan

| Kode | Luaran                                                                         | Status   | Bukti                                                                      | Blocker                | Prioritas |
| ---- | ------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------- | ---------------------- | --------- |
| O-01 | Draf laporan akhir disetujui dosen pembimbing sebelum UAS                      | Belum    | Belum ada draf                                                             | Laporan belum ditulis  | P0        |
| O-02 | Laporan akhir final BAB I–V beserta lampiran, satu berkas per kelompok         | Belum    | `laporan/README.md` baru berupa kerangka                                   | Laporan belum ditulis  | P0        |
| O-03 | Tautan aplikasi dan akses repositori kode                                      | Sebagian | §8.6: repositori publik sudah tertaut; aplikasi daring belum ada           | URL aplikasi belum ada | P0        |
| O-04 | Dokumentasi teknis aplikasi                                                    | Selesai  | `README.md`, `docs/DECISIONS.md`, `docs/OPERATIONS.md`, `docs/HANDOVER.md` | —                      | P0        |
| O-05 | Logbook bimbingan bertanda tangan sesuai Lampiran C                            | Belum    | §11.3.1 masih kosong                                                       | Data tim               | P0        |
| O-06 | Bukti kesepakatan 5.4, lembar UAT, dan Lembar Serah Terima                     | Belum    | Template tersedia; bukti belum ada                                         | Data mitra             | P0        |
| O-07 | Bahan presentasi dan demonstrasi                                               | Belum    | Belum ada berkas                                                           | Pekerjaan tim          | P0        |
| O-08 | User manual aplikasi                                                           | Belum    | Belum ada berkas manual                                                    | Pekerjaan teknis       | P0        |
| O-09 | Tangkapan layar aplikasi untuk laporan                                         | Belum    | Tabel §8.5 masih berisi placeholder                                        | Pekerjaan teknis       | P0        |
| O-10 | Potongan kode program penting untuk lampiran                                   | Belum    | Belum dikompilasi                                                          | Pekerjaan teknis       | P1        |
| O-11 | Presentasi progres 50% pada Tahap 3 (UTS) memuat Section 5–7 dan rencana kerja | Belum    | Belum ada bahan presentasi                                                 | Pekerjaan tim          | P0        |

### 2.11 Daftar periksa sebelum dikumpulkan

| Kode | Persyaratan                                                                              | Status   | Bukti                                            | Blocker                                     | Prioritas |
| ---- | ---------------------------------------------------------------------------------------- | -------- | ------------------------------------------------ | ------------------------------------------- | --------- |
| C-01 | Setiap masalah berstatus Diselesaikan muncul pada matriks Section 10                     | Selesai  | §10.1                                            | —                                           | P1        |
| C-02 | Setiap rumusan masalah memiliki tujuan yang sesuai dan dijawab pada 5.1 Kesimpulan       | Sebagian | Rumusan dan tujuan ada; kesimpulan belum         | Hasil pengukuran                            | P0        |
| C-03 | Setiap KF Wajib memiliki use case, halaman, kasus uji, dan skenario UAT                  | Selesai  | §10.2                                            | —                                           | P1        |
| C-04 | Aktor BPMN to-be sama dengan aktor use case dan entitas ERD sama dengan tabel basis data | Selesai  | §10.5                                            | —                                           | P1        |
| C-05 | Setiap KNF memiliki ukuran dan hasil pengujian                                           | Sebagian | §8.7.3; 4 dari 9 KNF sudah terukur               | KNF-03, KNF-05, KNF-08, KNF-09 belum diukur | P1        |
| C-06 | Baseline dan hasil indikator ditulis beserta sumbernya                                   | Belum    | §9.2 masih kosong                                | Data mitra                                  | P0        |
| C-07 | Setiap teori pada BAB II digunakan di BAB III atau BAB IV                                | Sebagian | Pemetaan teori tersedia; laporan belum ditulis   | Laporan belum ditulis                       | P1        |
| C-08 | Format penulisan sesuai Bab V.A panduan                                                  | Belum    | Aturan dicatat; laporan belum dibuat             | Laporan belum ditulis                       | P0        |
| C-09 | Data pribadi pada laporan dan tangkapan layar disamarkan                                 | Sebagian | Aturan privasi tersedia                          | Artefak visual belum ada                    | P0        |
| C-10 | Pertanyaan, fitur, atau perubahan ruang lingkup setelah Progres 1 diberi tanda           | Belum    | Belum ada penanda pada draf laporan              | Laporan belum ditulis                       | P1        |
| C-11 | Presentasi mengikuti alur masalah, solusi, demonstrasi, lalu UAT dan indikator           | Belum    | Belum ada bahan presentasi                       | Pekerjaan tim                               | P0        |
| C-12 | Demonstrasi menjalankan skenario UAT, bukan menelusuri seluruh menu                      | Belum    | Skenario UAT tersedia; demonstrasi belum disusun | Pekerjaan tim                               | P1        |

### 2.12 Peta bukti kriteria rubrik

Panduan Bab VI.B menilai enam kriteria rubrik. Tabel ini memetakan setiap
kriteria ke lokasi bukti yang akan diperiksa dosen. Tabel ini tidak memakai
kolom status karena status per persyaratan sudah ada pada bagian 2.1–2.11; satu
kriteria rubrik dapat terpenuhi sebagian saja.

| Kriteria rubrik                    | Bukti utama menurut panduan                                                                 | Lokasi di repositori                                                                                                                             | Catatan kesiapan                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| 1. Identifikasi Masalah dan Tujuan | Section 4, 5.1–5.3                                                                          | `05-masalah-dan-ruang-lingkup.md` §5.1–§5.3; kandidat masalah dan Instrumen 3 masih menunggu data mitra                                          | Kuat pada analisis penyebab; bukti mitra belum ada                                                  |
| 2. Metodologi dan Perancangan      | 8.1, Section 6, Section 7, 8.2–8.5                                                          | `06-proses-bisnis-dan-kebutuhan.md`, `07-data.md`, `08-aplikasi-dan-pengujian.md` §8.1–§8.5, `bpmn/`                                             | Lengkap; fishbone masih berbentuk mindmap dan wireframe belum divalidasi mitra                      |
| 3. Implementasi dan Hasil Proyek   | 8.6, 8.7, 9.1, demonstrasi                                                                  | Kode di `src/`, unit test `tests/unit/` (27 berkas, 150 test), E2E `tests/e2e/` (38 skenario x 2 proyek), `09-validasi-dan-serah-terima.md` §9.1 | Kode dan pengujian otomatis kuat; UAT mitra dan demonstrasi belum dijalankan                        |
| 4. Analisis dan Pembahasan         | 9.2, 9.5, Section 10, subbab 4.3                                                            | `09-validasi-dan-serah-terima.md` §9.2 dan §9.5, `10-matriks-keterlacakan.md`, kerangka §4.3 di `laporan/README.md`                              | Matriks keterlacakan lengkap; hasil indikator, pembahasan, dan kesimpulan belum ditulis             |
| 5. Laporan Akhir dan Dokumentasi   | Format penulisan, user manual, dokumentasi teknis                                           | `laporan/README.md` (sistematika), `README.md`, `docs/OPERATIONS.md`, `docs/HANDOVER.md`; user manual belum ada                                  | Dokumentasi teknis ada; laporan BAB I–V dan user manual belum ditulis                               |
| 6. Sikap dan Profesionalisme       | Logbook (11.3), kontribusi anggota (11.2), catatan pertemuan mitra, nilai Amanah dan Siddiq | `11-manajemen-proyek.md` §11.1–§11.3; `docs/DECISIONS.md` sebagai jejak keputusan                                                                | Format dan riwayat keputusan tersedia; logbook bertanda tangan dan pembagian peran tim masih kosong |

---

## 3. Rekap status

Rekap ini dihitung dari kolom **Status** pada tabel bagian 2.

| Status       | Jumlah | Persentase |
| ------------ | -----: | ---------: |
| Selesai      |     55 |        37% |
| Sebagian     |     48 |        32% |
| Belum        |     43 |        29% |
| Belum diukur |      3 |         2% |
| **Total**    |    149 |       100% |

Dari 149 butir yang diperiksa, **55 butir selesai**, **48 butir sebagian**,
**43 butir belum**, dan **3 butir belum diukur**. Butir `Sebagian` dan `Belum`
didominasi oleh bukti mitra, artefak visual, dan dokumen administratif, bukan
oleh fitur aplikasi yang belum dibuat. Tiga butir `Belum diukur` adalah S5-11
(baseline), S8-26 (SUS), dan S9-05 (pengukuran ulang indikator); ketiganya
memerlukan mitra.

## 4. Urutan tindakan yang disarankan

### 4.1 Blocker P0 yang harus diselesaikan lebih dulu

1. Lengkapi Instrumen 1–4: transkrip bertanda tangan, tanggal observasi, izin
   kutipan, dan notulen prioritas mitra (jawaban 30–31 sudah ada, tanda tangan
   belum).
2. Ukur baseline I-01–I-13 sebelum aplikasi dipakai mitra.
3. Adakan notulen persetujuan 5.4 dan validasi 6.4, lalu pindai buktinya.
4. Jalankan UAT-01–UAT-17 dengan pengguna mitra, kumpulkan lembar bertanda
   tangan, foto/video, dan catat umpan balik.
5. Jalankan SUS 3–5 pengguna dan laporkan skor per pengguna.
6. Ukur ulang indikator setelah masa pakai 1–2 minggu.
7. Ambil tangkapan layar semua halaman dengan data contoh yang disamarkan.
8. Tulis user manual dan lengkapi tautan aplikasi daring pada 8.6.
9. Susun laporan BAB I–V sesuai format, lalu minta persetujuan dosen.
10. Lengkapi logbook bimbingan, kontribusi anggota, dan Lembar Serah Terima.

### 4.2 Pekerjaan yang dapat dimulai tanpa data mitra

- Menggambar ulang fishbone M-01–M-05 dalam bentuk Ishikawa yang benar.
- Mengambil tangkapan layar aplikasi (14 halaman, data contoh disamarkan).
- Menulis user manual berdasarkan alur yang sudah berjalan.
- Mengukur KNF-03 dan KNF-05 dengan data dummy; KNF-08 dan KNF-09 memerlukan
  data mitra untuk ukuran waktu tanggap dan kepuasan.
- Menguji TC-34 (kinerja unggah nota) dan TC-35 (pemulihan setelah gangguan)
  memakai data dummy.
- Menyusun tabel riwayat kegagalan dan uji ulang dari `docs/DECISIONS.md`.
- Merapikan ERD dan kamus data agar konsisten dengan skema final (12 tabel).
- Menyiapkan bahan presentasi dan skenario demonstrasi.
- Memetakan commit `https://github.com/Aryadp29/speedboat-internal` ke anggota;
  repositori sudah publik, tetapi identitas penulis commit masih satu.

### 4.3 Batas yang tidak boleh dilanggar

- Jangan mengisi data mitra dengan asumsi atau data karangan.
- Jangan menyalin rencana sebagai realisasi.
- Jangan menaikkan status menjadi `Selesai` tanpa bukti yang dapat diperiksa.
- Jangan menghapus keterbatasan yang sudah tercatat; jelaskan di BAB IV.3.
- Jangan menjalankan `npm audit fix --force` hanya untuk menghilangkan advisory
  Prisma 6; perbaikannya memerlukan migrasi major.

## 5. Cara memperbarui checklist

1. Ubah status hanya setelah bukti disimpan di `docs/progres-akhir/bukti/`.
2. Tulis lokasi bukti pada kolom **Bukti**, bukan hanya nama kegiatan.
3. Jika status berubah menjadi `Selesai`, cantumkan tanggal dan nama berkas.
4. Setelah UAT, perbarui Section 10 dan rekap status ini pada hari yang sama.
5. Jalankan ulang `npm run check` dan `npm run test:e2e` sebelum menandai
   pengujian selesai.
6. Periksa kembali jumlah penanda data mitra, data tim, status belum, dan
   pengukuran belum dilakukan setelah setiap pembaruan besar.
