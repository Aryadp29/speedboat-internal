# Section 9 — Validasi, Evaluasi, dan Serah Terima

**Penanggung jawab utama:** [Bersama]
**Status:** kerangka. Section ini **tidak sah** tanpa pengguna nyata dari mitra,
lembar UAT bertanda tangan, dan pengukuran indikator. Jangan mengisi hasil
dengan simulasi tim.

## 9.1 User Acceptance Test (UAT) bersama mitra

Aturan pelaksanaan:

- Peserta adalah pengguna nyata: minimal satu Owner/PIC, satu Sopir, dan satu
  ABK pencatat. Anggota tim hanya mendampingi dan mencatat.
- Skenario disusun dari KF Wajib dan aktivitas BPMN to-be.
- Setiap sesi difoto/direkam (wajah dan data pribadi disamarkan) dan lembar UAT
  ditandatangani pengguna.
- Hasil hanya boleh **Diterima**, **Diterima dengan catatan**, atau **Ditolak**.

| Kode   | Skenario UAT                                            | KF    | Pengguna mitra       | Hasil     | Catatan pengguna     |
| ------ | ------------------------------------------------------- | ----- | -------------------- | --------- | -------------------- |
| UAT-01 | Masuk sesuai role dan keluar                            | KF-01 | `[PERLU DATA MITRA]` | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-02 | Menambah akun kru dan menonaktifkannya                  | KF-02 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-03 | Menambah kapal dan mengubah status                      | KF-03 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-04 | Menambah rute dan tarif                                 | KF-04 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-05 | Menambah jadwal keberangkatan/kepulangan                | KF-05 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-06 | Membuka pelayaran hari ini                              | KF-06 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-07 | Menugaskan kapal, sopir, ABK, pencatat                  | KF-07 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-08 | Mengisi jam aktual dan kendala                          | KF-08 | Sopir                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-09 | Mengisi penumpang, BBM, pengeluaran, foto nota          | KF-09 | ABK pencatat         | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-10 | Memverifikasi trip dan memastikan data terkunci         | KF-10 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-11 | Mengembalikan laporan dan memperbaikinya                | KF-11 | Owner, Sopir/ABK     | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-12 | Membatalkan trip dengan alasan                          | KF-12 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-13 | Mencatat dan mengoreksi perawatan                       | KF-13 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-14 | Membaca dasbor 30 hari                                  | KF-14 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-15 | Memfilter laporan per tanggal dan kapal                 | KF-15 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-16 | Membaca prediksi dan MAE/MAPE                           | KF-16 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |
| UAT-17 | Menelusuri siapa dan kapan trip diubah (didampingi tim) | KF-17 | Owner                | `[BELUM]` | `[PERLU DATA MITRA]` |

Bukti yang dilampirkan: daftar hadir, lembar UAT bertanda tangan, foto/video,
dan tangkapan layar hasil. Simpan di
`docs/progres-akhir/bukti/09-uat/`.

## 9.2 Pengukuran indikator keberhasilan

Pengukuran dilakukan setelah aplikasi dipakai mitra minimal 1–2 minggu. Jika
periode terlalu singkat, nyatakan secara terbuka dan laporkan bagian yang dapat
diukur (misalnya satu siklus rekap saat uji coba).

| Kode | Kode masalah | Indikator                                       | Baseline             | Setelah aplikasi | Target               | Tercapai? |
| ---- | ------------ | ----------------------------------------------- | -------------------- | ---------------- | -------------------- | --------- |
| I-01 | M-01         | Waktu mencatat satu trip                        | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | ≤ 5 menit            | `[BELUM]` |
| I-02 | M-01         | Entri ulang data operasional                    | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                    | `[BELUM]` |
| I-03 | M-01         | Kelengkapan laporan trip                        | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 100%                 | `[BELUM]` |
| I-04 | M-02         | Trip dipakai tanpa verifikasi                   | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                    | `[BELUM]` |
| I-05 | M-02         | Perubahan data terverifikasi tanpa pengembalian | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                    | `[BELUM]` |
| I-06 | M-02         | Waktu menelusuri audit satu trip                | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | ≤ 2 menit            | `[BELUM]` |
| I-07 | M-03         | Waktu menyusun rekap bulanan                    | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | ≤ 10 menit           | `[BELUM]` |
| I-08 | M-03         | Selisih angka laporan dan manual                | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                    | `[BELUM]` |
| I-09 | M-03         | Keterlambatan laporan tersedia                  | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | ≤ 1 hari kerja       | `[BELUM]` |
| I-10 | M-04         | Perawatan memiliki catatan biaya                | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 100%                 | `[BELUM]` |
| I-11 | M-04         | Waktu mencari riwayat perawatan                 | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | ≤ 1 menit            | `[BELUM]` |
| I-12 | M-05         | MAE/MAPE prediksi penumpang                     | `[BELUM DIUKUR]`     | `[BELUM DIUKUR]` | MAE ≤ 10; MAPE ≤ 20% | `[BELUM]` |
| I-13 | M-05         | Selisih BBM aktual dan prediksi                 | `[BELUM DIUKUR]`     | `[BELUM DIUKUR]` | ≤ 15%                | `[BELUM]` |

Cara pengukuran rinci ada pada 5.3.4. Setiap angka wajib menyebut sumber
(observasi, wawancara, log aplikasi, atau laporan). Jika target tidak tercapai,
tuliskan penyebab dan bagian yang sudah membaik; jangan membulatkan hasil agar
terlihat berhasil.

## 9.3 Umpan balik dan perbaikan

Umpan balik dicatat apa adanya, termasuk yang tidak dikerjakan. Kode `UB-xx`
baru dibuat setelah UAT.

| Kode  | Umpan balik          | Sumber               | Tindakan             | Status    | Alasan bila tidak dikerjakan |
| ----- | -------------------- | -------------------- | -------------------- | --------- | ---------------------------- |
| UB-01 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[BELUM]` | `[PERLU DATA MITRA]`         |
| UB-02 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[BELUM]` | `[PERLU DATA MITRA]`         |
| UB-03 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[BELUM]` | `[PERLU DATA MITRA]`         |
| UB-04 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[BELUM]` | `[PERLU DATA MITRA]`         |
| UB-05 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[BELUM]` | `[PERLU DATA MITRA]`         |

Kemungkinan umpan balik yang sudah diketahui dari audit teknis, tetapi **belum
boleh dicatat sebagai UB** sampai mitra menyatakannya:

- Pencarian berdasarkan nama kru atau kapal.
- Ekspor laporan ke Excel.
- Riwayat tugas pekerja lebih dari satu hari.
- Notifikasi WhatsApp otomatis.

Jika muncul, nilai apakah masuk ruang lingkup 5.3. Jika tidak, beri alasan
“di luar ruang lingkup 5.3” dan jangan dikerjakan diam-diam.

## 9.4 Serah terima

### 9.4.1 Checklist serah terima

- [ ] Aplikasi dapat diakses pada alamat `[PERLU DATA TIM]`.
- [ ] Akun Owner, Sopir, dan ABK nyata sudah dibuat; akun contoh dinonaktifkan.
- [ ] Kredensial diserahkan langsung kepada PIC, **tidak** ditulis di laporan.
- [ ] Dokumentasi teknis: `README.md`, `docs/DECISIONS.md`, `docs/OPERATIONS.md`,
      `docs/HANDOVER.md`, dan user manual `[PERLU DATA TIM]`.
- [ ] Lokasi backup database dan folder foto nota disepakati.
- [ ] Data dummy dihapus dengan `npm run db:clean:dummy`.
- [ ] Data lama (jika ada) dipindahkan dan direkonsiliasi.
- [ ] Pelatihan singkat dilakukan dan daftar hadir disimpan.
- [ ] Lembar Serah Terima ditandatangani PIC mitra dan perwakilan tim.
- [ ] Kontak penanggung jawab operasional dan teknis diserahkan.

### 9.4.2 Pelatihan

| Tanggal              | Peserta              | Peran | Materi                                               | Durasi               | Bukti                |
| -------------------- | -------------------- | ----- | ---------------------------------------------------- | -------------------- | -------------------- |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | Owner | Verifikasi, pembatalan, laporan, perawatan, prediksi | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | Sopir | Jam aktual, kendala, pengembalian                    | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | ABK   | Penumpang, BBM, pengeluaran, foto nota               | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |

### 9.4.3 Lembar Serah Terima

| Peran                | Nama                 | Jabatan          | Tanggal              | Tanda tangan |
| -------------------- | -------------------- | ---------------- | -------------------- | ------------ |
| Penyerah             | `[PERLU DATA TIM]`   | Perwakilan tim   | `[PERLU DATA MITRA]` |              |
| Penerima operasional | `[PERLU DATA MITRA]` | PIC mitra        | `[PERLU DATA MITRA]` |              |
| Penerima teknis      | `[PERLU DATA MITRA]` | Pengelola teknis | `[PERLU DATA MITRA]` |              |

## 9.5 Keterbatasan

Keterbatasan berikut berasal dari temuan proyek, bukan saran umum.

| Kode | Keterbatasan                                                                                 | Dampak                                                                         | Rekomendasi                                                                         |
| ---- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| L-01 | Rate limit login disimpan di memori proses                                                   | Tidak akurat bila aplikasi dijalankan lebih dari satu instance                 | Pindahkan ke penyimpanan bersama sebelum scale-out                                  |
| L-02 | Foto nota disimpan di disk lokal                                                             | Backup database saja tidak cukup                                               | Cadangkan `UPLOAD_DIR` bersama database; pertimbangkan object storage               |
| L-03 | Prediksi dibuat saat halaman dibuka, tanpa cron                                              | Tanggal yang tidak dibuka tidak memiliki prediksi tersimpan                    | Tambahkan penjadwalan bila mitra membutuhkan riwayat prediksi lengkap               |
| L-04 | Prediksi memakai rata-rata tertimbang, belum memperhitungkan hari libur, cuaca, dan lonjakan | Akurasi terbatas pada pola normal                                              | Kumpulkan variabel tambahan; evaluasi ulang MAE/MAPE                                |
| L-05 | Dasbor pekerja hanya menampilkan tugas hari ini                                              | Pekerja tidak dapat melihat riwayat sendiri                                    | Tambahkan halaman riwayat bila diminta mitra                                        |
| L-06 | Data terverifikasi dikunci; koreksi hanya lewat pengembalian                                 | Alur koreksi lebih panjang                                                     | Pertahankan demi audit; latih Owner                                                 |
| L-07 | Pembatalan trip bersifat final                                                               | Salah batal harus ditangani administratif di database                          | Tambahkan tindakan pemulihan dengan audit bila diperlukan                           |
| L-08 | Perawatan masuk total biaya, tidak dialokasikan per trip                                     | Laba per trip tidak memuat perawatan                                           | Dokumentasikan definisi laba; jangan membandingkan laba per trip dengan total biaya |
| L-09 | Belum ada ekspor CSV/Excel, notifikasi otomatis, integrasi WhatsApp                          | Rekap masih dibaca di layar                                                    | Kumpulkan kebutuhan ekspor pada UAT                                                 |
| L-10 | Audit log belum menyimpan diff sebelum/sesudah per kolom                                     | `metadata` mencatat konteks nilai kunci, tetapi bukan riwayat setiap perubahan | Pertahankan `metadata`; tambahkan diff terstruktur hanya bila diminta mitra         |
| L-11 | Tarif rute masih opsional                                                                    | Pendapatan dapat bernilai 0 tanpa peringatan keras                             | Wajibkan tarif atau tampilkan peringatan pada laporan                               |
| L-12 | ~~Belum ada `CHECK` database untuk nominal dan liter~~ **sudah ditutup 12 Des 2026**         | Kini database menolak nominal negatif, liter nol, dan nilai mustahil lain      | Dipertahankan lewat migrasi `20261212000000_audit_metadata_and_checks`              |
| L-13 | Aplikasi berupa web, bukan aplikasi native                                                   | Bergantung pada browser dan sinyal                                             | Uji pada perangkat mitra; sediakan mode hemat data bila perlu                       |

Keterbatasan L-01 sampai L-03 dan L-05 sampai L-09 sudah tercatat pada
`docs/HANDOVER.md`. L-10 masih berlaku dalam bentuk yang lebih sempit: `metadata`
menyimpan konteks, bukan diff lengkap. L-12 sudah ditutup pada 12 Desember 2026
dan dibuktikan melalui `bukti/07-pengujian/2026-12-12-perbaikan-a04-a06.md`.
Keduanya tetap dibahas pada Bab IV.3 Pembahasan agar keputusan perbaikan terlihat.

### 9.5.1 Draf keterbatasan M-04/M-05 (belum diterapkan)

Tabel L-01–L-13 belum memuat status M-04/M-05 karena keputusan 5.2.1 belum final.
Dua baris draf (L-14 dan L-15) tersedia pada
[`05-masalah-dan-ruang-lingkup.md`](05-masalah-dan-ruang-lingkup.md) §5.2.2.
Baris itu hanya ditambahkan bila opsi 2 dipilih. Bila Instrumen 1b dilaksanakan
dan buktinya cukup, M-04/M-05 dilaporkan sebagai masalah yang didukung bukti,
bukan sebagai keterbatasan.
