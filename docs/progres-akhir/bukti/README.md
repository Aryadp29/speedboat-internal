# Bukti Progres Akhir

Folder ini menampung bukti yang tidak boleh dikarang. Buat subfolder berikut
saat bukti tersedia, lalu perbarui tautannya pada dokumen Section 5–10.

| Folder                | Isi                                                               | Dipakai pada  |
| --------------------- | ----------------------------------------------------------------- | ------------- |
| `01-instrumen/`       | Instrumen 1–4 yang sudah diisi; Instrumen 1b masih draf kosong    | Section 5, 7  |
| `02-observasi/`       | Foto kondisi kerja, dermaga, dan artefak visual lain (disamarkan) | 5.1, 6.1, 7.2 |
| `03-validasi/`        | Notulen validasi BPMN/KF dan daftar hadir                         | 6.4           |
| `04-persetujuan/`     | Notulen atau tangkapan layar persetujuan ruang lingkup            | 5.4           |
| `05-data-nyata/`      | Data satu periode yang sudah disamarkan                           | 7.2           |
| `06-bpmn/`            | Log validasi dan pemeriksaan visual BPMN 2.0                      | 6.1, 6.2      |
| `06-tangkapan-layar/` | Tangkapan layar setiap halaman aplikasi                           | 8.5           |
| `07-pengujian/`       | Log `npm run check`, log E2E, hasil KNF                           | 8.7           |
| `08-sus/`             | Kuesioner SUS dan rekap skor per pengguna                         | 8.7.4         |
| `09-uat/`             | Lembar UAT bertanda tangan, daftar hadir, foto/video              | 9.1           |
| `10-indikator/`       | Bukti baseline dan pengukuran ulang                               | 5.3.4, 9.2    |
| `11-serah-terima/`    | Berita acara, daftar hadir pelatihan, checklist                   | 9.4           |
| `12-logbook/`         | Logbook bimbingan bertanda tangan                                 | Section 11    |

## Bukti yang sudah tersedia

| Berkas                                                  | Isi                                                                         |
| ------------------------------------------------------- | --------------------------------------------------------------------------- |
| `02-observasi/a1-transaksi-tunai-di-atas-speedboat.jpg` | Artefak A1: transaksi tunai di atas speedboat                               |
| `02-observasi/a2-dermaga-ramai.jpg`                     | Artefak A2: kondisi dermaga saat ramai                                      |
| `07-pengujian/2026-12-12-npm-check.md`                  | Hasil lint, typecheck, dan 150 unit test                                    |
| `07-pengujian/2026-12-12-e2e-produksi.md`               | Hasil E2E produksi 38/38                                                    |
| `07-pengujian/2026-12-12-perbaikan-a04-a06.md`          | Migrasi, pengujian constraint, metadata audit, dan E2E setelah perbaikan    |
| `07-pengujian/2026-12-12-upgrade-next-16.5.1.md`        | Alasan, cara, hasil, dan rollback upgrade keamanan Next.js                  |
| `07-pengujian/2026-12-13-pemeriksaan-ulang.md`          | `npm run check` 150 test, E2E mobile 38/38, cek 360 px 14/14, TC-30         |
| `06-bpmn/2026-12-13-validasi-bpmn.md`                   | Validasi `bpmn-moddle`, render `bpmn-js`, dan perbaikan tata letak BPMN     |
| `01-instrumen/instrumen-1b-wawancara-susulan.md`        | Draf pertanyaan susulan M-04/M-05; **belum diisi dan belum ditandatangani** |

Bukti mitra pada folder `01`–`06` dan `08`–`12` masih harus diisi dari lapangan.
Folder `01-instrumen/` baru berisi draf Instrumen 1b, bukan jawaban mitra.

Catatan untuk `02-observasi/`: kedua foto berasal dari dokumen Progres 1 dan
belum memuat tanggal pengambilan. Wajah orang lain pada foto belum disamarkan;
samarkan sebelum dipakai pada laporan atau presentasi, kecuali ada izin tertulis.
Ringkasan instrumen dan kutipan wawancara ada pada
[`../04-mitra-dan-instrumen.md`](../04-mitra-dan-instrumen.md).

## Aturan

1. Jangan menaruh kredensial, `AUTH_SECRET`, atau data pribadi tanpa izin
   tertulis. Samarkan nama, nomor telepon, dan alamat.
2. Setiap berkas diberi nama yang menyebut tanggal dan isi, misalnya
   `2026-12-01-notulen-validasi-bpmn.pdf`.
3. Tautkan berkas dari dokumen Section yang memakai, jangan hanya menaruh di
   folder.
4. Bukti asli tetap disimpan; folder ini boleh berisi salinan yang disamarkan.
