# BPMN 2.0 — Proses Bisnis As-Is dan To-Be

Folder ini berisi berkas **BPMN 2.0** untuk Section 6. Berkas `.bpmn` adalah
rujukan utama; gambar PNG dan SVG hanya untuk lampiran laporan. Diagram Mermaid
pada [`../06-proses-bisnis-dan-kebutuhan.md`](../06-proses-bisnis-dan-kebutuhan.md)
dipertahankan untuk tinjauan cepat di Git.

## 1. Daftar berkas

| Berkas                                                           | Proses                              | Sumber Section |
| ---------------------------------------------------------------- | ----------------------------------- | -------------- |
| [`Process_AsIs_Operasional.bpmn`](Process_AsIs_Operasional.bpmn) | Operasional harian as-is            | 6.1.1          |
| [`Process_AsIs_Pelaporan.bpmn`](Process_AsIs_Pelaporan.bpmn)     | Pelaporan dan rekap as-is           | 6.1.2          |
| [`Process_AsIs_Perawatan.bpmn`](Process_AsIs_Perawatan.bpmn)     | Perawatan kapal as-is               | 6.1.3          |
| [`Process_AsIs_Perencanaan.bpmn`](Process_AsIs_Perencanaan.bpmn) | Perencanaan penumpang dan BBM as-is | 6.1.4          |
| [`Process_ToBe_Operasional.bpmn`](Process_ToBe_Operasional.bpmn) | Operasional harian to-be            | 6.2            |
| [`gambar/*.png`](gambar/)                                        | Gambar untuk laporan dan presentasi | —              |
| [`gambar/*.svg`](gambar/)                                        | Gambar vektor untuk diperbesar      | —              |

Setiap proses memakai satu pool dengan lane aktor. Teks anotasi memakai kode
`N01`–`N14` dan kode masalah `M-01`–`M-05`; aktivitas memakai kode `A-xx`,
`B-xx`, `C-xx`, `D-xx`, `T-xx`, dan `S-xx` yang sama dengan Section 6 dan
Section 10.

## 2. Keputusan pemodelan

- **Lane** mengikuti aktor nyata: Owner, Sopir, ABK, Bengkel, dan Sistem.
  Aktor Sistem hanya muncul pada proses to-be.
- **User task** dipakai untuk aktivitas yang dikerjakan Owner, Sopir, ABK, atau
  Bengkel. **Service task** dipakai untuk aktivitas aplikasi (S-01–S-07).
- **Gateway paralel** ditambahkan hanya untuk menyatakan penggabungan yang
  memang menunggu dua masukan: `Gateway_Join_A05`, `Gateway_Join_D03`, dan
  `Gateway_Join_Laporan`. Gateway ini tidak menambah aktivitas atau kebutuhan
  baru.
- **Gateway inclusive** `Gateway_G1` dipakai karena cabang “Ya” menuju dua task
  sekaligus (Sopir dan ABK), sedangkan cabang “Tidak” menuju pembatalan.
- **Gateway exclusive** dipakai pada `Gateway_A08`, `Gateway_D05`, `Gateway_G2`,
  dan `Gateway_G3` karena hanya satu cabang yang dipilih.
- **Text annotation** menempel pada aktivitas tempat masalah terjadi, bukan
  pada lane. Garis asosiasi putus-putus bukan sequence flow.
- **Jalur balik** (`Ya` pada `Gateway_A08`, `Belum`, `Kembalikan`, `Batalkan`)
  digambar sebagai sequence flow yang kembali ke aktivitas pengisian. Ini
  menyederhanakan representasi; pada aplikasi, pengguna diarahkan ke laporan yang
  belum lengkap.

## 3. Cara membuka dan mengekspor

1. Buka [bpmn.io](https://demo.bpmn.io/) atau Camunda Modeler.
2. Pilih **Open File** lalu buka salah satu berkas `.bpmn`.
3. Untuk ekspor gambar, pilih **Export as SVG** atau **Export as PNG**. Berkas
   `gambar/*.svg` dan `gambar/*.png` di folder ini sudah diekspor dengan cara
   tersebut.
4. Jangan mengubah koordinat `BPMNDiagram` secara manual. Gunakan editor BPMN
   agar bentuk dan garis tetap konsisten.

Berkas juga dapat diperiksa melalui ekstensi VS Code **BPMN Modeler** atau
pustaka `bpmn-js`.

## 4. Validasi

| Pemeriksaan               | Alat                           | Hasil                                      |
| ------------------------- | ------------------------------ | ------------------------------------------ |
| Struktur dan sintaks BPMN | `bpmn-moddle` 10.4.0           | 5 berkas valid, tanpa warning atau error   |
| Render dan lane           | `bpmn-js` 18                   | 5 berkas tampil; lane, task, dan garis ada |
| Ekspor gambar             | `bpmn-js` `saveSVG` + Chromium | PNG dan SVG dihasilkan untuk 5 berkas      |

Log validasi ada di
[`../bukti/06-bpmn/2026-12-13-validasi-bpmn.md`](../bukti/06-bpmn/2026-12-13-validasi-bpmn.md).
Validasi diulang pada 13 Desember 2026 setelah revisi label dan alur as-is:
5 berkas `OK`, tanpa warning, dan gambar PNG/SVG diekspor ulang.

## 5. Riwayat revisi

| Tanggal     | Perubahan                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 13 Des 2026 | Label aktivitas as-is operasional dan pelaporan disesuaikan dengan dokumen Progres 1 (mitra tidak memiliki buku, Excel, atau aplikasi). `A-02` menjadi mengemudi dan menerima pembayaran, `A-04` membeli BBM, `A-06` menyetor dan melapor lisan; gateway `A-08` menjadi “Ada trip berikutnya?”. Pelaporan mendapat lane Sopir untuk `B-02`. `N14` pada to-be dipindah ke `S-04` dengan teks “setor dan rekap tanpa catatan”. `.bpmn`, gambar, dan Mermaid diperbarui bersamaan. |

## 6. Batasan yang masih berlaku

- BPMN as-is operasional (6.1.1) dan pelaporan (6.1.2) sudah dicocokkan dengan
  Instrumen 1–2 pada 13 Desember 2026. BPMN perawatan (6.1.3) dan perencanaan
  (6.1.4) **belum punya bukti instrumen** dan masih berupa rekonstruksi tim.
- BPMN as-is dan to-be **belum divalidasi mitra** pada 6.4. Koreksi istilah atau
  alur harus diterapkan pada `.bpmn`, Mermaid, tabel aktivitas, dan gambar.
- Jalur `Belum` pada `Gateway_G2` dan jalur `Ya` pada `Gateway_A08`
  digambarkan kembali ke satu task sebagai wakil. Aplikasi dapat mengarahkan
  pengguna ke beberapa laporan yang belum lengkap.
- Warna penanda aktivitas baru/berubah belum dipakai. Penanda saat ini berupa
  text annotation `N13` dan `N14`. Jika dosen mensyaratkan warna, tambahkan
  atribut warna pada `BPMNShape` tanpa mengubah semantik proses.
