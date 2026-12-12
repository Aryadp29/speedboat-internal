# Section 5 — Penetapan Masalah dan Ruang Lingkup Proyek

**Penanggung jawab utama:** [Bersama]
**Status:** draf kerja. Seluruh penyebab dan prioritas wajib diverifikasi dengan
Instrumen 1–4 dan disetujui PIC mitra sebelum dipakai pada Section 6–10.

> **Peringatan metodologis.** Dokumen ini tidak boleh dipakai sebagai bukti
> bahwa masalah mitra sudah terbukti. Penyebab pada 5.1 adalah rumusan kerja
> yang disusun dari konteks operasional Speedboat Makarti Jaya. Setiap penyebab
> harus memiliki bukti pada kolom **Bukti**. Penyebab tanpa bukti dihapus, bukan
> dipertahankan karena “masuk akal”.

## 5.1 Analisis akar masalah

Kandidat masalah mengikuti urutan Instrumen 3. Lima kandidat yang dipakai pada
draf ini adalah:

| Kode | Kandidat masalah                                               |
| ---- | -------------------------------------------------------------- |
| M-01 | Pencatatan operasional harian tersebar dan dikerjakan berulang |
| M-02 | Data operasional belum terverifikasi dan tidak terkunci        |
| M-03 | Rekap dan laporan disusun manual serta tidak konsisten         |
| M-04 | Riwayat perawatan kapal tidak terdokumentasi rapi              |
| M-05 | Perencanaan penumpang dan BBM tidak berbasis data historis     |

### 5.1.1 Fishbone M-01 — pencatatan operasional tersebar

```mermaid
mindmap
  root((M-01 Pencatatan operasional tersebar))
    Manusia
      Sopir mencatat jam di buku pribadi
      ABK mencatat penumpang dan BBM terpisah
      Owner menyalin ulang laporan
    Metode
      Tidak ada alur baku serah terima catatan
      Koreksi dilakukan lisan
      Tidak ada satu identitas trip antar media
    Data
      Angka penumpang dan BBM tidak satu baris
      Nota fisik mudah tertukar
      Format tanggal dan nominal berbeda
    Teknologi
      WhatsApp dan buku tanpa validasi
      Tidak ada aplikasi terpusat
    Sumber Daya
      Perangkat terbatas
      Sinyal tidak stabil di atas kapal
```

| Penyebab                                       | Kategori    | Bukti                                        | Dapat ditangani aplikasi?                               | KF terkait          |
| ---------------------------------------------- | ----------- | -------------------------------------------- | ------------------------------------------------------- | ------------------- |
| Sopir dan ABK mencatat pada media berbeda      | Manusia     | `[PERLU DATA MITRA: Instrumen 2, observasi]` | Ya                                                      | KF-06, KF-08, KF-09 |
| Owner menyalin ulang catatan ke buku/Excel     | Metode      | `[PERLU DATA MITRA: Instrumen 2, wawancara]` | Ya                                                      | KF-08, KF-09, KF-14 |
| Tidak ada identitas trip yang sama antar media | Data        | `[PERLU DATA MITRA: Instrumen 1]`            | Ya                                                      | KF-06, KF-07        |
| Nota fisik mudah tertukar atau hilang          | Data        | `[PERLU DATA MITRA: Instrumen 2]`            | Ya                                                      | KF-09               |
| Perangkat atau sinyal terbatas                 | Sumber daya | `[PERLU DATA MITRA: pertanyaan 30]`          | Sebagian: aplikasi web responsif, bukan aplikasi native | KNF-06              |

Penyebab organisasi seperti “satu orang merangkap beberapa tugas” atau “jam
kerja padat” **tidak** diselesaikan aplikasi dan tidak boleh dijadikan dasar
fitur.

### 5.1.2 Fishbone M-02 — data belum terverifikasi dan tidak terkunci

```mermaid
mindmap
  root((M-02 Data belum terverifikasi))
    Manusia
      Owner memercayai laporan lisan
      Pencatat dapat mengubah angka kapan saja
    Metode
      Tidak ada pemeriksaan sebelum laporan dipakai
      Tidak ada catatan siapa mengubah apa
      Pembatalan trip tidak tercatat
    Data
      Laporan tidak lengkap tetap dianggap sah
      Angka lama dan baru bercampur
    Teknologi
      Spreadsheet dapat diedit tanpa jejak
      Tidak ada pembatasan peran
    Sumber Daya
      Tidak ada waktu khusus untuk verifikasi
```

| Penyebab                                          | Kategori    | Bukti                             | Dapat ditangani aplikasi?             | KF terkait           |
| ------------------------------------------------- | ----------- | --------------------------------- | ------------------------------------- | -------------------- |
| Data dapat diubah setelah dilaporkan              | Metode      | `[PERLU DATA MITRA: Instrumen 1]` | Ya                                    | KF-10, KF-11, KNF-03 |
| Tidak ada jejak siapa melakukan perubahan         | Teknologi   | `[PERLU DATA MITRA: Instrumen 2]` | Ya                                    | KF-17, KNF-04        |
| Laporan belum lengkap tetap dipakai               | Metode      | `[PERLU DATA MITRA: Instrumen 2]` | Ya                                    | KF-10                |
| Tidak ada pembatasan peran saat mengakses data    | Teknologi   | `[PERLU DATA MITRA: Instrumen 1]` | Ya                                    | KF-01, KF-02, KNF-01 |
| Trip batal tidak tercatat dan tetap masuk laporan | Data        | `[PERLU DATA MITRA: Instrumen 2]` | Ya                                    | KF-12                |
| Verifikasi dianggap pekerjaan tambahan            | Sumber daya | `[PERLU DATA MITRA: wawancara]`   | Tidak; diselesaikan dengan alur kerja | —                    |

### 5.1.3 Fishbone M-03 — rekap dan laporan manual

```mermaid
mindmap
  root((M-03 Rekap dan laporan manual))
    Manusia
      Owner menghitung sendiri
      Angka disusun dari ingatan
    Metode
      Rekap dikerjakan akhir bulan
      Tidak ada definisi indikator baku
      Koreksi dilakukan setelah laporan jadi
    Data
      Total BBM dan biaya lain tercampur
      Pendapatan dan biaya tidak satu periode
      Data trip batal ikut terhitung
    Teknologi
      Excel dengan rumus berbeda tiap file
      Tidak ada filter tanggal dan kapal
    Sumber Daya
      Waktu rekap terbatas
      Tidak ada staf khusus administrasi
```

| Penyebab                                            | Kategori    | Bukti                               | Dapat ditangani aplikasi?                   | KF terkait          |
| --------------------------------------------------- | ----------- | ----------------------------------- | ------------------------------------------- | ------------------- |
| Rekap dihitung manual dari beberapa sumber          | Metode      | `[PERLU DATA MITRA: Instrumen 2]`   | Ya                                          | KF-14, KF-15        |
| Definisi indikator berbeda antar laporan            | Data        | `[PERLU DATA MITRA: Instrumen 1]`   | Ya, setelah definisi disepakati             | KF-15, 7.4          |
| Trip batal atau belum terverifikasi ikut dihitung   | Data        | `[PERLU DATA MITRA: Instrumen 2]`   | Ya                                          | KF-10, KF-12, KF-15 |
| Tidak ada filter tanggal dan kapal                  | Teknologi   | `[PERLU DATA MITRA: Instrumen 1]`   | Ya                                          | KF-15               |
| Laporan baru tersedia jauh setelah periode berjalan | Metode      | `[PERLU DATA MITRA: Instrumen 2]`   | Ya                                          | KF-14, KF-15        |
| Waktu administrasi terbatas                         | Sumber daya | `[PERLU DATA MITRA: pertanyaan 30]` | Tidak; aplikasi hanya mempersingkat langkah | —                   |

### 5.1.4 Fishbone M-04 — riwayat perawatan kapal

```mermaid
mindmap
  root((M-04 Riwayat perawatan kapal))
    Manusia
      Kendala dilaporkan lisan
      Teknisi dan Owner berganti informasi
    Metode
      Perawatan tidak selalu dicatat
      Tidak ada hubungan kendala trip dan perbaikan
      Tidak ada pemeriksaan berkala
    Data
      Nota bengkel disimpan terpisah
      Riwayat biaya tidak terakumulasi
      Jenis pekerjaan tidak baku
    Teknologi
      Tidak ada basis data perawatan
      Pencarian riwayat manual
    Sumber Daya
      Biaya perawatan tidak selalu terdokumentasi
```

| Penyebab                                          | Kategori    | Bukti                             | Dapat ditangani aplikasi?                        | KF terkait   |
| ------------------------------------------------- | ----------- | --------------------------------- | ------------------------------------------------ | ------------ |
| Kendala trip tidak terhubung ke catatan perbaikan | Data        | `[PERLU DATA MITRA: Instrumen 2]` | Ya                                               | KF-08, KF-13 |
| Riwayat dan biaya perawatan tidak terakumulasi    | Metode      | `[PERLU DATA MITRA: Instrumen 1]` | Ya                                               | KF-13, KF-15 |
| Jenis pekerjaan tidak baku                        | Data        | `[PERLU DATA MITRA: Instrumen 1]` | Sebagian; aplikasi menyediakan kolom teks        | KF-13        |
| Tidak ada pengingat pemeriksaan berkala           | Teknologi   | `[PERLU DATA MITRA: wawancara]`   | Belum; di luar ruang lingkup                     | —            |
| Nota bengkel tidak terpusat                       | Sumber daya | `[PERLU DATA MITRA: Instrumen 2]` | Sebagian; biaya dicatat, foto nota bengkel belum | KF-13        |

### 5.1.5 Fishbone M-05 — perencanaan tanpa data historis

```mermaid
mindmap
  root((M-05 Perencanaan tanpa data historis))
    Manusia
      Owner memakai pengalaman pribadi
      Kru menyesuaikan kapal secara mendadak
    Metode
      Tidak ada evaluasi permintaan per jadwal
      BBM diperkirakan tanpa pola historis
      Hari libur dan musim tidak dicatat
    Data
      Data penumpang lampau tidak dianalisis
      Data BBM tidak dipisah per jadwal
      Data trip batal mencemari pola
    Teknologi
      Tidak ada alat peramalan
      Rekap manual tidak siap dianalisis
    Sumber Daya
      Kapal dan kru terbatas
      Lonjakan permintaan tidak terduga
```

| Penyebab                                 | Kategori | Bukti                             | Dapat ditangani aplikasi?       | KF terkait   |
| ---------------------------------------- | -------- | --------------------------------- | ------------------------------- | ------------ |
| Perencanaan hanya berdasarkan pengalaman | Metode   | `[PERLU DATA MITRA: Instrumen 2]` | Ya, sebagai pendukung keputusan | KF-16        |
| Data historis tidak dianalisis           | Data     | `[PERLU DATA MITRA: Instrumen 1]` | Ya                              | KF-15, KF-16 |
| Data trip batal mencemari pola           | Data     | `[PERLU DATA MITRA: Instrumen 2]` | Ya                              | KF-12, KF-16 |
| BBM diperkirakan tanpa pola              | Metode   | `[PERLU DATA MITRA: Instrumen 1]` | Ya                              | KF-09, KF-16 |
| Hari libur dan cuaca tidak tercatat      | Data     | `[PERLU DATA MITRA: wawancara]`   | Belum; di luar ruang lingkup    | —            |

## 5.2 Penetapan masalah yang diselesaikan

Nilai setiap kandidat mengikuti tabel panduan. Kolom **Prioritas menurut mitra**
wajib diisi dari pertanyaan 31–32 Instrumen 3, bukan penilaian tim.

| Kode | Dampak bagi mitra                                           | Frekuensi      | Prioritas mitra      | Dapat dibantu aplikasi?         | Layak sesuai waktu dan kompetensi? | Keputusan             |
| ---- | ----------------------------------------------------------- | -------------- | -------------------- | ------------------------------- | ---------------------------------- | --------------------- |
| M-01 | Pekerjaan berulang, risiko data hilang, laporan terlambat   | Harian         | `[PERLU DATA MITRA]` | Ya                              | Ya                                 | Diselesaikan (usulan) |
| M-02 | Data tidak dapat dipertanggungjawabkan, koreksi tanpa jejak | Setiap laporan | `[PERLU DATA MITRA]` | Ya                              | Ya                                 | Diselesaikan (usulan) |
| M-03 | Owner terlambat mengetahui kondisi biaya dan pendapatan     | Bulanan        | `[PERLU DATA MITRA]` | Ya                              | Ya                                 | Diselesaikan (usulan) |
| M-04 | Riwayat dan biaya perawatan tidak terlacak                  | Tidak rutin    | `[PERLU DATA MITRA]` | Ya                              | Ya                                 | Diselesaikan (usulan) |
| M-05 | Kapasitas dan BBM tidak sesuai permintaan                   | Mingguan       | `[PERLU DATA MITRA]` | Ya, sebagai pendukung keputusan | Ya                                 | Diselesaikan (usulan) |

Alasan singkat:

- **M-01** diselesaikan karena aplikasi menggantikan pencatatan ganda dengan
  satu input per trip.
- **M-02** diselesaikan karena verifikasi, pengembalian, pembatalan, dan audit
  log mengubah data operasional menjadi terkunci dan dapat ditelusuri.
- **M-03** diselesaikan karena laporan dan dasbor dihitung dari satu sumber data
  terverifikasi.
- **M-04** diselesaikan karena catatan perawatan memiliki entitas, biaya, dan
  tautan ke trip sumber.
- **M-05** diselesaikan karena prediksi memakai riwayat terverifikasi dan
  dievaluasi terhadap aktual.

> **[PERLU KONFIRMASI]** Jika mitra menilai salah satu masalah bukan prioritas,
> ubah keputusan menjadi **Tidak diselesaikan** dan hapus seluruh jejaknya dari
> Section 6–10. Fitur yang tetap ada tanpa kode masalah harus dihapus atau
> dijelaskan pada Section 10.

## 5.3 Tujuan, ruang lingkup, dan indikator keberhasilan

### 5.3.1 Rumusan masalah

| Kode | Rumusan masalah                                                                                                            |
| ---- | -------------------------------------------------------------------------------------------------------------------------- |
| M-01 | Bagaimana merancang dan membangun aplikasi yang menghilangkan pencatatan operasional berulang pada Speedboat Makarti Jaya? |
| M-02 | Bagaimana memastikan data operasional hanya dipakai setelah diverifikasi, terkunci, dan memiliki jejak audit?              |
| M-03 | Bagaimana menyusun laporan penumpang, pendapatan, dan biaya secara konsisten dari satu sumber data?                        |
| M-04 | Bagaimana mencatat dan menelusuri riwayat serta biaya perawatan setiap kapal?                                              |
| M-05 | Bagaimana memanfaatkan data historis terverifikasi untuk memperkirakan penumpang dan BBM tujuh hari ke depan?              |

### 5.3.2 Tujuan proyek (SMART)

| Kode | Tujuan                                                                                                     | S                                | M                                          | A                             | R                               | T                              |
| ---- | ---------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------ | ----------------------------- | ------------------------------- | ------------------------------ |
| M-01 | Menyediakan satu input operasional per trip oleh Sopir dan ABK sehingga Owner tidak menyalin ulang catatan | Satu formulir per peran          | Jumlah input ganda turun menjadi 0         | Mengikuti alur kerja yang ada | Menghapus pekerjaan berulang    | Akhir semester gasal 2026/2027 |
| M-02 | Menerapkan verifikasi Owner, penguncian data, dan audit log untuk seluruh perubahan kritis                 | Aturan verifikasi dan penguncian | 100% trip terverifikasi tidak dapat diubah | Hanya tiga role               | Menjaga akuntabilitas           | Akhir semester gasal 2026/2027 |
| M-03 | Menyediakan dasbor dan laporan terverifikasi dengan filter tanggal dan kapal                               | Satu sumber agregasi             | Waktu rekap ≤ target 5.3.4                 | Data sudah tersedia           | Mengurangi rekap manual         | Akhir semester gasal 2026/2027 |
| M-04 | Mencatat riwayat perawatan per kapal beserta biaya dan tautan trip sumber                                  | Satu catatan per pekerjaan       | 100% pekerjaan tercatat                    | Form sederhana                | Menghubungkan kendala dan biaya | Akhir semester gasal 2026/2027 |
| M-05 | Menghasilkan prediksi penumpang dan BBM tujuh hari serta evaluasi MAE/MAPE                                 | Tujuh hari ke depan              | MAE/MAPE dihitung terhadap aktual          | Data 180 hari tersedia        | Mendukung keputusan kapasitas   | Akhir semester gasal 2026/2027 |

### 5.3.3 Ruang lingkup dan batasan

**Termasuk:**

- Autentikasi dan otorisasi tiga role: Owner, Sopir, ABK.
- Master data akun, kapal, rute, dan jadwal.
- Pembuatan pelayaran dan trip harian otomatis saat halaman dibuka.
- Penugasan kapal, sopir, 2–3 ABK, dan satu pencatat.
- Laporan Sopir: jam aktual dan kendala.
- Laporan ABK: penumpang, BBM, pengeluaran lain, foto nota, pembatalan
  pengeluaran.
- Verifikasi, pengembalian, pembatalan trip, dan penguncian data.
- Riwayat perawatan kapal dan biayanya.
- Dasbor Owner, laporan terverifikasi, dan prediksi tujuh hari.
- Audit log untuk aksi kritis.

**Tidak termasuk:**

- Pemesanan penumpang, e-tiket, pembayaran, dan akun penumpang.
- Aplikasi mobile native.
- Integrasi WhatsApp, email, atau payment gateway.
- Pemindaian nota otomatis (OCR).
- Pengingat perawatan berkala dan jadwal servis.
- Ekspor CSV/Excel.
- Manajemen gaji, absensi, atau inventaris suku cadang.

### 5.3.4 Indikator keberhasilan

Indikator diturunkan dari pertanyaan 34 Instrumen 1. Baseline **wajib diukur
sebelum aplikasi dipakai**; angka di bawah ini belum diisi.

| Kode | Kode masalah | Indikator                                               | Baseline             | Target                               | Cara mengukur                                                 |
| ---- | ------------ | ------------------------------------------------------- | -------------------- | ------------------------------------ | ------------------------------------------------------------- |
| I-01 | M-01         | Waktu mencatat satu trip oleh Sopir dan ABK             | `[PERLU DATA MITRA]` | ≤ 5 menit per trip setelah pelatihan | Hentikan waktu dari mulai input sampai simpan, 10 sampel      |
| I-02 | M-01         | Jumlah entri ulang data operasional yang sama           | `[PERLU DATA MITRA]` | 0 entri ulang                        | Bandingkan catatan lama dan data aplikasi selama masa uji     |
| I-03 | M-01         | Kelengkapan laporan trip per hari                       | `[PERLU DATA MITRA]` | 100% trip operasional lengkap        | Hitung trip `lengkap` dibagi trip operasional                 |
| I-04 | M-02         | Trip yang dipakai untuk laporan tanpa verifikasi        | `[PERLU DATA MITRA]` | 0 trip                               | Periksa laporan hanya memuat status `terverifikasi`           |
| I-05 | M-02         | Perubahan data terverifikasi tanpa pengembalian         | `[PERLU DATA MITRA]` | 0 kejadian                           | Uji langsung dan periksa audit log                            |
| I-06 | M-02         | Waktu menelusuri siapa dan kapan suatu trip diubah      | `[PERLU DATA MITRA]` | ≤ 2 menit                            | Uji pencarian audit log untuk 5 trip                          |
| I-07 | M-03         | Waktu menyusun rekap bulanan                            | `[PERLU DATA MITRA]` | ≤ 10 menit                           | Hentikan waktu dari buka halaman sampai laporan siap dibaca   |
| I-08 | M-03         | Selisih angka laporan aplikasi dan perhitungan manual   | `[PERLU DATA MITRA]` | 0 selisih                            | Rekonsiliasi 10 trip sampel                                   |
| I-09 | M-03         | Keterlambatan laporan tersedia setelah periode berakhir | `[PERLU DATA MITRA]` | ≤ 1 hari kerja                       | Catat tanggal verifikasi terakhir dan tanggal laporan diakses |
| I-10 | M-04         | Pekerjaan perawatan yang memiliki catatan biaya         | `[PERLU DATA MITRA]` | 100%                                 | Bandingkan nota bengkel dan data aplikasi                     |
| I-11 | M-04         | Waktu mencari riwayat perawatan satu kapal              | `[PERLU DATA MITRA]` | ≤ 1 menit                            | Uji filter kapal dan rentang tanggal                          |
| I-12 | M-05         | MAE dan MAPE prediksi penumpang                         | `[BELUM DIUKUR]`     | MAE ≤ 10 penumpang; MAPE ≤ 20%       | Halaman prediksi membandingkan prediksi tersimpan dan aktual  |
| I-13 | M-05         | Selisih BBM aktual dan prediksi                         | `[BELUM DIUKUR]`     | ≤ 15% per trip                       | Bandingkan prediksi dan liter BBM terverifikasi               |

Angka target I-12 dan I-13 adalah usulan teknis. Target harus disepakati mitra;
jika mitra tidak menetapkan angka, nyatakan target sebagai “lebih baik dari
baseline” dan laporkan hasil apa adanya.

## 5.4 Kesepakatan dengan mitra

Bagian ini **belum sah** sampai memiliki bukti. Isi tabel berikut dan lampirkan
notulen bertanda tangan PIC atau tangkapan layar persetujuan.

| Item yang disepakati      | Ringkasan | Tanggal              | Pihak mitra          | Bukti                |
| ------------------------- | --------- | -------------------- | -------------------- | -------------------- |
| Kandidat masalah          | M-01–M-05 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| Masalah yang diselesaikan | M-01–M-05 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| Tujuan dan indikator      | I-01–I-13 | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |
| Ruang lingkup dan batasan | 5.3.3     | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]` |

Tempatkan bukti di `docs/progres-akhir/bukti/05-persetujuan-mitra/`. Data
pribadi pada tangkapan layar WA harus disamarkan.
