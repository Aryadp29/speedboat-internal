# Section 5 — Penetapan Masalah dan Ruang Lingkup Proyek

**Penanggung jawab utama:** [Bersama]
**Status:** draf kerja dengan data mitra terisi. Instrumen 1–4 sudah tersedia
(ringkasan pada [`04-mitra-dan-instrumen.md`](04-mitra-dan-instrumen.md)), tetapi
tanda tangan narasumber dan persetujuan PIC pada 5.4 belum ada.

> **Peringatan metodologis.** Dokumen ini tidak boleh dipakai sebagai bukti
> bahwa kelima masalah mitra sudah terbukti. Yang terbukti melalui Instrumen 3
> adalah K1–K3, dengan K4 sebagai pendukung. Setiap penyebab harus memiliki bukti
> pada kolom **Bukti**. Penyebab tanpa bukti dihapus, bukan dipertahankan karena
> “masuk akal”. M-04 dan M-05 masih tanpa bukti instrumen dan diperlakukan sesuai
> 5.2.1.

## 5.1 Analisis akar masalah

Kandidat masalah pada dokumen ini mengikuti **Instrumen 3** mitra (K1–K4) dan
dipetakan ke kode `M-01`–`M-05` yang sudah dipakai pada BPMN, KF, kasus uji, dan
matriks keterlacakan. Rincian instrumen, kutipan jawaban, dan foto observasi ada
pada [`04-mitra-dan-instrumen.md`](04-mitra-dan-instrumen.md).

| Kode | Kandidat masalah                                                 | Padanan Instrumen 3 | Status bukti                    |
| ---- | ---------------------------------------------------------------- | ------------------- | ------------------------------- |
| M-01 | Pencatatan uang masuk dan keluar tidak ada; mengandalkan ingatan | K1, K2              | Didukung Instrumen 1 dan 2      |
| M-02 | Setoran dan angka tidak dapat diverifikasi atau ditelusuri       | K3                  | Didukung Instrumen 1 dan 2      |
| M-03 | Rekap dan laporan tidak tersedia dari data yang konsisten        | K3                  | Didukung Instrumen 1            |
| M-04 | Riwayat perawatan kapal tidak terdokumentasi                     | —                   | **Belum ada bukti Instrumen 3** |
| M-05 | Perencanaan penumpang dan BBM tidak berbasis data historis       | — (sebagian Q20)    | **Belum ada bukti Instrumen 3** |

### 5.1.1 Fishbone M-01 — pencatatan uang masuk dan keluar tidak ada

```mermaid
mindmap
  root((M-01 Pencatatan uang masuk dan keluar tidak ada))
    Manusia
      Sopir merangkap admin dan pemegang uang
      Tangan basah saat menerima uang dan mencari kembalian
      Konsentrasi terbagi antara kemudi dan transaksi
    Metode
      Pembayaran tunai tanpa nota atau tiket
      BBM dipotong langsung dari penerimaan
      Setoran disampaikan lisan tanpa rincian
    Data
      Tidak ada bukti transaksi per pembayaran
      Jumlah penumpang per hari tidak tercatat
      Angka hanya ada dalam ingatan satu orang
    Teknologi
      Tidak ada aplikasi pencatatan keuangan
      Ponsel dipakai untuk WhatsApp, bukan untuk mencatat
      Sinyal dermaga lemah dan ponsel rawan basah
    Sumber Daya
      Kuota terbatas
      Belum ada komputer
```

| Penyebab                                   | Kategori    | Bukti                                               | Dapat ditangani aplikasi?                               | KF terkait          |
| ------------------------------------------ | ----------- | --------------------------------------------------- | ------------------------------------------------------- | ------------------- |
| Pembayaran tunai tanpa nota atau tiket     | Metode      | Instrumen 1 jawaban 3, 14, 18; Instrumen 2 tahap 1  | Ya: satu formulir per trip dengan bukti foto nota       | KF-06, KF-08, KF-09 |
| BBM dipotong dari penerimaan tanpa catatan | Metode      | Instrumen 1 jawaban 23–24; Instrumen 2 tahap 2      | Ya: BBM dicatat sebagai pengeluaran terpisah            | KF-09               |
| Jumlah penumpang tidak tercatat            | Data        | Instrumen 1 jawaban 20, 22                          | Ya: kolom penumpang per trip                            | KF-09               |
| Tidak ada identitas trip yang sama         | Data        | Instrumen 1 jawaban 14–19 (tidak ada data tertulis) | Ya: trip menjadi kunci data                             | KF-06, KF-07        |
| Sinyal lemah dan ponsel rawan basah        | Sumber daya | Instrumen 1 jawaban 29                              | Sebagian: aplikasi web responsif, bukan aplikasi native | KNF-06, KNF-07      |

Penyebab organisasi seperti “satu orang merangkap beberapa tugas” atau “jam kerja
padat” **tidak** diselesaikan aplikasi dan tidak boleh dijadikan dasar fitur. Beban
kerja ganda tetap dicatat sebagai konteks (K4) dan menjadi alasan kebutuhan
non-fungsional: input singkat, layar kecil, dan tahan sinyal lemah.

### 5.1.2 Fishbone M-02 — setoran tidak dapat diverifikasi dan ditelusuri

```mermaid
mindmap
  root((M-02 Setoran tidak dapat diverifikasi))
    Manusia
      Pemilik menerima laporan lisan
      Pemilik tidak punya data pembanding
      Pengemudi menghitung sendiri
    Metode
      Tidak ada pemeriksaan sebelum setoran diterima
      Selisih diselesaikan dengan diskusi lisan
      Tidak ada catatan siapa menghitung dan kapan
    Data
      Angka setoran tidak dapat dihitung ulang
      Pendapatan kotor dan bersih tidak terpisah
      Tidak ada riwayat perubahan angka
    Teknologi
      Tidak ada media penyimpanan data
      Tidak ada pembatasan peran
      Tidak ada jejak audit
    Sumber Daya
      Waktu verifikasi tidak ada
      Verifikasi dianggap pekerjaan tambahan
```

| Penyebab                                 | Kategori    | Bukti                                                 | Dapat ditangani aplikasi?                           | KF terkait           |
| ---------------------------------------- | ----------- | ----------------------------------------------------- | --------------------------------------------------- | -------------------- |
| Setoran hanya disampaikan lisan          | Metode      | Instrumen 1 jawaban 5, 16–17, 24; Instrumen 2 tahap 3 | Ya: laporan tersimpan dan dapat dibuka kembali      | KF-10, KF-11, KF-12  |
| Tidak ada data pembanding untuk mengecek | Data        | Instrumen 1 jawaban 19, 24                            | Ya: angka dihitung dari data trip                   | KF-10, KF-14, KF-15  |
| Selisih diselesaikan dengan hitung ulang | Metode      | Instrumen 1 jawaban 11–12                             | Sebagian: selisih terlihat, keputusan tetap manusia | KF-10, KF-11         |
| Tidak ada jejak siapa mengubah angka     | Teknologi   | Instrumen 1 jawaban 16–19 (tidak ada pencatatan)      | Ya: audit log aksi kritis                           | KF-17, KNF-04        |
| Tidak ada pembatasan peran               | Teknologi   | Instrumen 1 jawaban 4 (sopir melakukan semuanya)      | Ya: tiga role dengan hak berbeda                    | KF-01, KF-02, KNF-01 |
| Verifikasi dianggap beban tambahan       | Sumber daya | Instrumen 1 jawaban 13 (bergantung pada satu orang)   | Tidak; diselesaikan dengan alur kerja               | —                    |

Catatan: pemilik belum pernah meminta fitur “kunci data”. Verifikasi dan
penguncian adalah **rancangan solusi** atas K3, bukan keluhan yang disebut
mitra secara harfiah. Hal ini dinyatakan terbuka agar tidak diklaim sebagai
kebutuhan yang sudah divalidasi.

### 5.1.3 Fishbone M-03 — rekap dan laporan tidak tersedia

```mermaid
mindmap
  root((M-03 Rekap dan laporan tidak tersedia))
    Manusia
      Pemilik hanya tahu angka dari ucapan
      Tidak ada staf administrasi
    Metode
      Tidak ada rekap harian, bulanan, atau tahunan
      Tidak ada definisi indikator baku
      Koreksi dilakukan setelah uang dihitung
    Data
      Pendapatan kotor dan bersih tidak terpisah
      Jumlah penumpang tidak tercatat
      Data setoran tidak tersimpan
    Teknologi
      Tidak ada aplikasi atau spreadsheet
      Tidak ada filter tanggal dan kapal
      Rekap tidak siap dianalisis
    Sumber Daya
      Waktu rekap terbatas
      Pekerjaan menumpuk pada satu orang
```

| Penyebab                                   | Kategori    | Bukti                                                | Dapat ditangani aplikasi?                   | KF terkait          |
| ------------------------------------------ | ----------- | ---------------------------------------------------- | ------------------------------------------- | ------------------- |
| Tidak ada rekap tertulis sama sekali       | Metode      | Instrumen 1 jawaban 17–21, 24                        | Ya: rekap dihitung dari data trip           | KF-14, KF-15        |
| Pendapatan kotor dan bersih tidak terpisah | Data        | Instrumen 1 jawaban 23–24                            | Ya: pendapatan dan pengeluaran dipisah      | KF-09, KF-14, KF-15 |
| Definisi indikator belum disepakati        | Data        | Instrumen 1 jawaban 33                               | Ya, setelah definisi disepakati             | KF-15, 7.4          |
| Tidak ada filter tanggal dan kapal         | Teknologi   | Instrumen 1 jawaban 21 (tidak ada laporan/statistik) | Ya: filter laporan                          | KF-15               |
| Laporan hanya tersedia saat setoran sore   | Metode      | Instrumen 1 jawaban 3, 24                            | Ya: laporan dapat dibuka kapan saja         | KF-14, KF-15        |
| Waktu administrasi terbatas                | Sumber daya | Instrumen 1 jawaban 13, 29                           | Tidak; aplikasi hanya mempersingkat langkah | —                   |

### 5.1.4 Fishbone M-04 — riwayat perawatan kapal (belum didukung Instrumen 3)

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

| Penyebab                                          | Kategori    | Bukti                           | Dapat ditangani aplikasi?                        | KF terkait   |
| ------------------------------------------------- | ----------- | ------------------------------- | ------------------------------------------------ | ------------ |
| Kendala trip tidak terhubung ke catatan perbaikan | Data        | `[BELUM ADA BUKTI INSTRUMEN 3]` | Ya                                               | KF-08, KF-13 |
| Riwayat dan biaya perawatan tidak terakumulasi    | Metode      | `[BELUM ADA BUKTI INSTRUMEN 3]` | Ya                                               | KF-13, KF-15 |
| Jenis pekerjaan tidak baku                        | Data        | `[BELUM ADA BUKTI INSTRUMEN 3]` | Sebagian; aplikasi menyediakan kolom teks        | KF-13        |
| Tidak ada pengingat pemeriksaan berkala           | Teknologi   | `[BELUM ADA BUKTI INSTRUMEN 3]` | Belum; di luar ruang lingkup                     | —            |
| Nota bengkel tidak terpusat                       | Sumber daya | `[BELUM ADA BUKTI INSTRUMEN 3]` | Sebagian; biaya dicatat, foto nota bengkel belum | KF-13        |

### 5.1.5 Fishbone M-05 — perencanaan tanpa data historis (belum didukung Instrumen 3)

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

| Penyebab                                 | Kategori | Bukti                                                                 | Dapat ditangani aplikasi?       | KF terkait   |
| ---------------------------------------- | -------- | --------------------------------------------------------------------- | ------------------------------- | ------------ |
| Perencanaan hanya berdasarkan pengalaman | Metode   | `[BELUM ADA BUKTI INSTRUMEN 3]`; sebagian dari Instrumen 1 jawaban 20 | Ya, sebagai pendukung keputusan | KF-16        |
| Data historis tidak dianalisis           | Data     | Instrumen 1 jawaban 20–22 (data tidak tersimpan)                      | Ya, setelah data terkumpul      | KF-15, KF-16 |
| Data trip batal mencemari pola           | Data     | `[BELUM ADA BUKTI INSTRUMEN 3]`                                       | Ya                              | KF-12, KF-16 |
| BBM diperkirakan tanpa pola              | Metode   | Instrumen 1 jawaban 23                                                | Ya                              | KF-09, KF-16 |
| Hari libur dan cuaca tidak tercatat      | Data     | `[BELUM ADA BUKTI INSTRUMEN 3]`                                       | Belum; di luar ruang lingkup    | —            |

## 5.2 Penetapan masalah yang diselesaikan

Kolom **Prioritas mitra** diisi dari jawaban Instrumen 1 nomor 30–31. Mitra
menyebut satu prioritas utama (pencatatan pembayaran dan setoran yang rapi) dan
alasan kepercayaan; mitra tidak diminta memberi peringkat kelima kandidat.

| Kode | Dampak bagi mitra                                           | Frekuensi      | Prioritas mitra                                                    | Dapat dibantu aplikasi?         | Layak sesuai waktu dan kompetensi? | Keputusan                                 |
| ---- | ----------------------------------------------------------- | -------------- | ------------------------------------------------------------------ | ------------------------------- | ---------------------------------- | ----------------------------------------- |
| M-01 | Uang masuk dan keluar tidak tercatat; angka hanya diingat   | Harian         | Prioritas utama (jawaban 30–31)                                    | Ya                              | Ya                                 | Diselesaikan (K1/K2 dipilih mitra)        |
| M-02 | Data tidak dapat dipertanggungjawabkan, koreksi tanpa jejak | Setiap laporan | Terkait langsung: selisih setoran dan kepercayaan (jawaban 24, 33) | Ya                              | Ya                                 | Diselesaikan (K3 dipilih mitra)           |
| M-03 | Owner terlambat mengetahui kondisi biaya dan pendapatan     | Harian         | Terkait langsung: rekap otomatis dan mudah dicek (jawaban 21, 32)  | Ya                              | Ya                                 | Diselesaikan (K3 dipilih mitra)           |
| M-04 | Riwayat dan biaya perawatan tidak terlacak                  | Tidak rutin    | Belum ditanyakan                                                   | Ya                              | Ya                                 | Diselesaikan dengan catatan (perlu bukti) |
| M-05 | Kapasitas dan BBM tidak sesuai permintaan                   | Mingguan       | Belum ditanyakan; hanya kebutuhan informasi (jawaban 20)           | Ya, sebagai pendukung keputusan | Ya                                 | Diselesaikan dengan catatan (perlu bukti) |

Alasan singkat:

- **M-01** diselesaikan karena aplikasi menggantikan pencatatan lisan dengan
  satu input per trip oleh Sopir dan ABK, termasuk BBM sebagai pengeluaran
  terpisah.
- **M-02** diselesaikan karena verifikasi, pengembalian, pembatalan, dan audit
  log membuat angka setoran dapat dihitung ulang dan ditelusuri.
- **M-03** diselesaikan karena laporan dan dasbor dihitung dari satu sumber data
  terverifikasi, tanpa rekap manual.
- **M-04** dan **M-05** tetap dibangun karena sudah menjadi bagian aplikasi,
  tetapi **belum memiliki bukti Instrumen 3**. Keduanya ditulis sebagai fitur
  pendukung dan wajib disebut pada keterbatasan 9.5.

### 5.2.1 Masalah di luar Instrumen 3

Panduan menyatakan fitur yang tidak dapat ditelusuri ke kandidat masalah berada
di luar ruang lingkup. M-04 dan M-05 termasuk kategori ini sampai bukti tambahan
ada. Dua jalan yang tersedia:

1. **Tambahkan Instrumen 1b.** Ajukan pertanyaan susulan kepada Ari dan Sumarman
   tentang (a) pencatatan riwayat perawatan dan biayanya, serta (b) perkiraan
   penumpang dan BBM sebelum berangkat. Simpan transkrip dan tanda tangan.
2. **Nyatakan sebagai pengembangan.** Tulis di BAB IV dan 9.5 bahwa M-04/M-05
   adalah fitur pendukung di luar masalah mitra yang terbukti, beserta risiko
   penilaian ruang lingkup.

Sampai salah satu dipilih, jangan menulis bahwa kelima masalah “terbukti dari
mitra”. Yang terbukti dari Instrumen 3 adalah K1–K3, dengan K4 sebagai pendukung.

### 5.2.2 Draf paragraf “di luar ruang lingkup” (belum diterapkan)

**Cara pakai.** Dua paragraf di bawah hanya dipakai bila opsi 2 pada 5.2.1
dipilih, yaitu Instrumen 1b tidak sempat dilaksanakan atau dosen menyetujui
M-04/M-05 dinyatakan sebagai pengembangan. Paragraf ini **belum** menjadi isi
laporan dan tidak boleh disalin sebelum keputusan itu ada. Bila Instrumen 1b
dilaksanakan dan buktinya cukup, hapus draf ini lalu perbarui 5.2.1, 6.1.3–6.1.4,
dan 9.5.

**Draf untuk BAB IV 4.3 Pembahasan.**

> Masalah M-01 sampai M-03 dapat ditelusuri langsung ke kandidat K1–K3 pada
> Instrumen 3 dan diperkuat Instrumen 1–2. Sebaliknya, M-04 (riwayat dan biaya
> perawatan) dan M-05 (perkiraan penumpang dan BBM) tidak memiliki kandidat pada
> Instrumen 3. Keduanya berasal dari kebutuhan informasi yang disebut pada
> Instrumen 1 jawaban 20 dan dari konteks operasional, bukan dari masalah yang
> dipilih mitra. Karena panduan menuntut setiap fitur dapat ditelusuri ke masalah
> mitra, M-04 dan M-05 dilaporkan sebagai fitur pendukung di luar ruang lingkup
> masalah yang terbukti. Fitur tersebut tetap diuji secara teknis melalui
> KF-13/UC-13/TC-23–TC-24/UAT-13 (M-04) dan KF-16/UC-16/TC-28/UAT-16 (M-05),
> tetapi tidak dipakai sebagai dasar penilaian ketercapaian masalah mitra.
> Pengembangan berikutnya perlu mengumpulkan bukti Instrumen 1b sebelum fitur
> sejenis dijadikan ruang lingkup utama.

**Draf untuk 9.5 Keterbatasan (L-14 dan L-15).**

| Kode | Keterbatasan                                  | Dampak                                                                                    | Rekomendasi                                                                  |
| ---- | --------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| L-14 | M-04 tidak memiliki kandidat pada Instrumen 3 | Riwayat perawatan berstatus fitur pendukung; tidak dinilai sebagai masalah mitra terbukti | Kumpulkan bukti Instrumen 1b sebelum menjadikannya ruang lingkup utama       |
| L-15 | M-05 tidak memiliki kandidat pada Instrumen 3 | Perkiraan penumpang/BBM berstatus fitur pendukung; tidak dinilai sebagai masalah terbukti | Kumpulkan data historis dan bukti kebutuhan sebelum memperluas ruang lingkup |

Draf pertanyaan untuk mengisi bukti tersebut ada pada
[`bukti/01-instrumen/instrumen-1b-wawancara-susulan.md`](bukti/01-instrumen/instrumen-1b-wawancara-susulan.md).

## 5.3 Tujuan, ruang lingkup, dan indikator keberhasilan

### 5.3.1 Rumusan masalah

| Kode | Rumusan masalah                                                                                                                                                                  |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M-01 | Bagaimana merancang dan membangun aplikasi yang mencatat uang masuk dan uang keluar per trip sehingga tidak lagi bergantung pada ingatan sopir pada Speedboat Sriwijaya Makarti? |
| M-02 | Bagaimana memastikan data operasional hanya dipakai setelah diverifikasi, terkunci, dan memiliki jejak audit?                                                                    |
| M-03 | Bagaimana menyusun laporan penumpang, pendapatan, dan biaya secara konsisten dari satu sumber data?                                                                              |
| M-04 | Bagaimana mencatat dan menelusuri riwayat serta biaya perawatan setiap kapal?                                                                                                    |
| M-05 | Bagaimana memanfaatkan data historis terverifikasi untuk memperkirakan penumpang dan BBM tujuh hari ke depan?                                                                    |

### 5.3.2 Tujuan proyek (SMART)

| Kode | Tujuan                                                                                                             | S                                | M                                              | A                             | R                               | T                              |
| ---- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------- | ---------------------------------------------- | ----------------------------- | ------------------------------- | ------------------------------ |
| M-01 | Menyediakan satu input operasional per trip oleh Sopir dan ABK sehingga setiap pembayaran dan pengeluaran tercatat | Satu formulir per peran          | Jumlah transaksi tanpa catatan turun menjadi 0 | Mengikuti alur kerja yang ada | Menggantikan catatan lisan      | Akhir semester gasal 2026/2027 |
| M-02 | Menerapkan verifikasi Owner, penguncian data, dan audit log untuk seluruh perubahan kritis                         | Aturan verifikasi dan penguncian | 100% trip terverifikasi tidak dapat diubah     | Hanya tiga role               | Menjaga akuntabilitas           | Akhir semester gasal 2026/2027 |
| M-03 | Menyediakan dasbor dan laporan terverifikasi dengan filter tanggal dan kapal                                       | Satu sumber agregasi             | Waktu rekap ≤ target 5.3.4                     | Data sudah tersedia           | Mengurangi rekap manual         | Akhir semester gasal 2026/2027 |
| M-04 | Mencatat riwayat perawatan per kapal beserta biaya dan tautan trip sumber                                          | Satu catatan per pekerjaan       | 100% pekerjaan tercatat                        | Form sederhana                | Menghubungkan kendala dan biaya | Akhir semester gasal 2026/2027 |
| M-05 | Menghasilkan prediksi penumpang dan BBM tujuh hari serta evaluasi MAE/MAPE                                         | Tujuh hari ke depan              | MAE/MAPE dihitung terhadap aktual              | Data 180 hari tersedia        | Mendukung keputusan kapasitas   | Akhir semester gasal 2026/2027 |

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

Indikator diturunkan dari Instrumen 1 nomor 33 (dokumen mitra menyebut 34
pertanyaan, tetapi penomoran berhenti di 33). Jawaban mitra: “selisih setoran
berkurang dan laporan mudah didapat”. Baseline **wajib diukur sebelum aplikasi
dipakai**; angka di bawah ini belum diisi.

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

Yang sudah tercatat pada dokumen Progres 1: mitra menyebut pencatatan pembayaran
dan setoran sebagai prioritas utama (jawaban 30–31), dan keputusan memilih
K1–K3 dengan K4 sebagai pendukung adalah hasil penilaian tim bersama arahan
dosen. Dokumen itu **belum** merupakan persetujuan ruang lingkup 5.4 karena tidak
memuat tanda tangan PIC dan belum menyebut M-04/M-05.

| Item yang disepakati      | Ringkasan                                            | Tanggal              | Pihak mitra                     | Bukti                |
| ------------------------- | ---------------------------------------------------- | -------------------- | ------------------------------- | -------------------- |
| Kandidat masalah          | K1–K3 dipilih; K4 pendukung; M-04/M-05 perlu bukti   | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]`            | `[PERLU DATA MITRA]` |
| Masalah yang diselesaikan | M-01–M-05 (M-04/M-05 dengan catatan 5.2.1)           | `[PERLU DATA MITRA]` | Sumarman (Pemilik), Ari (Sopir) | `[PERLU DATA MITRA]` |
| Tujuan dan indikator      | I-01–I-13; target I-12/I-13 masih usulan teknis      | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]`            | `[PERLU DATA MITRA]` |
| Ruang lingkup dan batasan | 5.3.3; pemesanan tiket dikeluarkan atas arahan dosen | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]`            | `[PERLU DATA MITRA]` |

Tempatkan bukti di `docs/progres-akhir/bukti/04-persetujuan/`. Data pribadi pada
tangkapan layar WhatsApp harus disamarkan.
