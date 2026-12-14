# Kerangka Laporan Akhir BAB I–V

**Status:** kerangka penulisan. Nomor Section bukan nomor bab. Isi setiap subbab
diambil dari Section yang disebutkan, lalu ditulis ulang sebagai paragraf
laporan, bukan ditempel sebagai tabel mentah.

## Aturan format (Panduan Bab V.A)

- Kertas A4 80 gram, tidak dicetak bolak-balik.
- Times New Roman 12 pt; judul bab 14 pt tebal; spasi 1,5.
- Margin kiri dan atas 3 cm; kanan dan bawah 3 cm.
- Istilah asing dicetak miring.
- Bagian awal: angka Romawi kecil. Isi sampai daftar pustaka: angka Arab di
  tengah bawah.
- Halaman judul dan pengesahan mengikuti Lampiran A dan B panduan.
- Data pribadi pada tangkapan layar dan lampiran disamarkan.

## Peta isi

| Subbab                          | Sumber                      | Status bahan                                  |
| ------------------------------- | --------------------------- | --------------------------------------------- |
| 1.1 Latar Belakang              | Section 2, Instrumen 3, 5.2 | Profil mitra `[PERLU DATA MITRA]`             |
| 1.2 Rumusan Masalah             | 5.3.1                       | Tersedia                                      |
| 1.3 Tujuan Perancangan          | 5.3.2, 5.3.4                | Tersedia; target perlu persetujuan            |
| 1.4 Batasan Masalah             | 5.3.3                       | Tersedia                                      |
| 2 Tinjauan Pustaka              | Teori yang dipakai          | Kerangka tersedia; penelitian terdahulu belum |
| 3.1 Metode Identifikasi Masalah | Section 1, 3, 4, 5.1        | Instrumen 1–4 belum                           |
| 3.2 Metode Pemecahan Masalah    | 8.1                         | Tersedia                                      |
| 3.3 Langkah Perancangan         | 5–9, 11.1                   | Sebagian; tanggal belum                       |
| 4.1 Hasil Perancangan           | 6, 7, 8.2–8.6               | Tersedia; tangkapan layar belum               |
| 4.2 Hasil Pengujian             | 8.7, 9.1, 9.2               | Otomasi tersedia; UAT/KNF belum               |
| 4.3 Pembahasan                  | 9.3, 9.5, 10                | Kerangka tersedia                             |
| 5.1 Kesimpulan                  | Jawaban rumusan masalah     | Menunggu hasil 9.2                            |
| 5.2 Saran                       | 9.5                         | Tersedia                                      |

---

## BAB I PENDAHULUAN

### 1.1 Latar Belakang

Alur penulisan:

1. Jelaskan profil mitra: nama usaha (Sriwijaya Makarti), lokasi (Desa Makarti
   Jaya), jumlah kapal (4 unit, 2 beroperasi), layanan, jumlah kru (1 pemilik, 1
   sopir, 3 ABK), dan lama beroperasi (sejak 2005). Data lengkap ada di
   [`../04-mitra-dan-instrumen.md`](../04-mitra-dan-instrumen.md) §4.1.
2. Jelaskan proses yang berjalan sekarang: pembayaran tunai tanpa nota, BBM
   dipotong dari penerimaan, setoran lisan, tanpa rekap.
3. Tunjukkan masalah yang terbukti dari Instrumen 1–4, bukan asumsi. Sebut K1–K3
   sebagai masalah yang terbukti dan K4 sebagai pendukung; jelaskan status
   M-04/M-05 sesuai [`../05-masalah-dan-ruang-lingkup.md`](../05-masalah-dan-ruang-lingkup.md)
   §5.2.1.
4. Jelaskan mengapa masalah itu penting: akuntabilitas setoran, kepercayaan
   pemilik–pengemudi, dan laporan yang dapat diperiksa.
5. Jelaskan solusi yang ditawarkan: aplikasi internal tiga role, verifikasi,
   penguncian, laporan; sebut fitur pendukung M-04/M-05 secara terbuka.
6. Akhiri dengan alasan pemilihan masalah pada 5.2.

Jangan menulis “semua proses masih manual” tanpa bukti. Sebutkan proses mana,
media apa, dan siapa pelakunya.

### 1.2 Rumusan Masalah

Gunakan lima rumusan pada 5.3.1 (M-04 dan M-05 ditulis dengan catatan 5.2.1).
Setiap rumusan harus:

- menyebut kode masalah;
- berupa pertanyaan yang dapat dijawab;
- tidak memuat solusi teknis yang terlalu sempit.

### 1.3 Tujuan Perancangan

Gunakan tabel SMART 5.3.2, lalu tulis sebagai paragraf. Setiap tujuan harus
menyebut kode masalah dan indikator pada 5.3.4. Jangan menambah tujuan yang tidak
memiliki rumusan masalah.

### 1.4 Batasan Masalah

Gunakan 5.3.3. Bedakan:

- **batasan ruang lingkup**: tidak ada pemesanan, pembayaran, e-tiket, aplikasi
  native, integrasi WhatsApp;
- **batasan teknis**: aplikasi web, satu instance, foto nota di disk lokal;
- **batasan data**: hanya jumlah penumpang, bukan identitas penumpang.

---

## BAB II TINJAUAN PUSTAKA

Setiap teori harus terlihat dipakai di BAB III atau BAB IV. Jangan menulis teori
yang tidak dipakai.

| Teori                                         | Sumber               | Dipakai di   |
| --------------------------------------------- | -------------------- | ------------ |
| BPMN dan pemodelan proses                     | White & Miers        | 6.1–6.2, 4.1 |
| Fishbone dan analisis akar masalah            | Kendall & Kendall    | 5.1, 3.1     |
| RAD/prototipe                                 | Kendall & Kendall    | 8.1, 3.2     |
| UML use case, activity, sequence              | Kendall & Kendall    | 8.2, 4.1     |
| ERD dan kamus data                            | Inguanez             | 7.3, 8.4     |
| CRISP-DM untuk data understanding/preparation | Chapman et al.       | 7.1–7.2      |
| Pengujian black-box dan unit                  | Pressman             | 8.7, 4.2     |
| SUS                                           | Brooke               | 8.7.4, 4.2   |
| Konsep operasional speedboat                  | `[PERLU DATA MITRA]` | 1.1, 4.3     |
| Penelitian terdahulu yang relevan             | `[PERLU DATA TIM]`   | 4.3          |

Penelitian terdahulu minimal tiga, masing-masing menjelaskan:

- masalah yang diselesaikan;
- metode dan teknologi;
- persamaan dan perbedaan dengan proyek ini;
- pelajaran yang diambil.

---

## BAB III METODE PENELITIAN

### 3.1 Metode Identifikasi Masalah

Jelaskan:

1. Teknik pengumpulan data: wawancara, observasi, dokumentasi (Instrumen 1–2).
2. Cara menyusun kandidat masalah dan fishbone (5.1).
3. Cara menilai prioritas dan memilih masalah (5.2).
4. Cara menyepakati ruang lingkup dengan mitra (5.4).
5. Keterbatasan identifikasi: jumlah informan, periode observasi, dan bias.

Lampirkan Instrumen 1–4. Bila wawancara susulan dilaksanakan, lampirkan juga
Instrumen 1b. Jangan hanya menyebut “wawancara”.

### 3.2 Metode Pemecahan Masalah

Gunakan 8.1. Jelaskan:

- metode RAD/prototipe dan alasannya;
- tahapan dan luaran setiap iterasi;
- keterlibatan mitra pada validasi;
- alat bantu: Next.js, PostgreSQL, Prisma, Vitest, Playwright.

### 3.3 Langkah-langkah Perancangan

Buat diagram alir tahapan dari Section 5 sampai 9:

```mermaid
flowchart LR
  A["Identifikasi masalah<br/>Section 5"] --> B["Analisis proses<br/>Section 6"]
  B --> C["Pemodelan data<br/>Section 7"]
  C --> D["Perancangan aplikasi<br/>Section 8.1-8.6"]
  D --> E["Implementasi dan pengujian<br/>Section 8.6-8.7"]
  E --> F["UAT dan evaluasi<br/>Section 9.1-9.3"]
  F --> G["Serah terima<br/>Section 9.4-9.5"]
  G --> H["Matriks keterlacakan<br/>Section 10"]
```

Jelaskan rencana kerja dan realisasi pada 11.1, termasuk keterlambatan.

---

## BAB IV HASIL DAN PEMBAHASAN

### 4.1 Hasil Perancangan/Pengembangan

Urutan yang disarankan:

1. Proses as-is dan to-be (6.1–6.2), dengan anotasi kode masalah.
2. KF/KNF (6.3) dan validasi mitra (6.4).
3. ERD, kardinalitas, kamus data (7.3).
4. Rancangan informasi dan visualisasi (7.4).
5. Use case, activity, sequence (8.2).
6. Arsitektur dan teknologi (8.3).
7. Implementasi basis data (8.4).
8. UI/UX dan tangkapan layar setiap halaman (8.5).
9. Status KF dan tautan kode (8.6).

Setiap gambar diberi nomor dan dirujuk di teks. Tangkapan layar harus
menunjukkan data contoh, bukan data pribadi mitra.

### 4.2 Hasil Pengujian

Sajikan berurutan:

1. Ringkasan unit dan integrasi (8.7.1): 27 berkas, 150 test, tanggal, log.
2. Black-box TC-01–TC-35 (8.7.2), termasuk kasus gagal dan uji ulang.
3. KNF (8.7.3), setiap KNF dengan angka dan metode.
4. Usability/SUS per pengguna (8.7.4), bukan hanya rata-rata.
5. UAT (9.1), hasil per skenario dan catatan pengguna.
6. Indikator (9.2), baseline, hasil, target, dan status tercapai.

Jangan menulis “semua pengujian berhasil” jika ada TC berstatus belum diuji.
Cantumkan tanggal eksekusi dan log mentah di lampiran.

### 4.3 Pembahasan

Pembahasan menafsirkan, bukan mengulang tabel:

- Mengapa indikator tercapai atau tidak?
- Bagian mana dari masalah M-01–M-05 yang benar-benar terselesaikan?
- Apa yang berubah pada cara kerja mitra?
- Bagaimana hasilnya dibandingkan teori RAD, BPMN, ERD, atau penelitian
  terdahulu?
- Keterbatasan mana yang paling memengaruhi hasil (L-01–L-13)?
- Apa dampak biaya operasional dan risiko adopsi?
- Apa yang tidak dapat disimpulkan karena periode pengukuran singkat?

Gunakan Section 10 untuk menunjukkan tidak ada fitur yang muncul tiba-tiba.
Jika ada KF yang ditolak mitra, bahas di sini, bukan disembunyikan.

---

## BAB V PENUTUP

### 5.1 Kesimpulan

Satu paragraf per rumusan masalah. Setiap kesimpulan harus:

- menjawab pertanyaan 5.3.1;
- menyebut bukti dari BAB IV;
- menyatakan tingkat ketercapaian, termasuk yang belum tercapai.

Contoh pola: “Rumusan masalah M-01 dijawab dengan aplikasi ...; berdasarkan
TC-09–TC-16 dan UAT-06–UAT-09, ...; indikator I-01 mencapai ...”.

### 5.2 Saran

Saran harus berasal dari temuan, bukan daftar umum. Kelompokkan menjadi:

- **untuk mitra**: pelatihan, kebiasaan verifikasi, backup, penugasan.
- **untuk pengembangan berikutnya**: audit metadata, `CHECK` database, ekspor,
  notifikasi, pemulihan pembatalan, riwayat pekerja.
- **untuk penelitian berikutnya**: evaluasi prediksi lebih panjang, variabel
  hari libur/cuaca, usability lanjutan.

---

## Lampiran wajib

- [ ] Instrumen 1–4.
- [ ] Instrumen 1b, bila wawancara susulan dilaksanakan (draf ada di `../bukti/01-instrumen/`).
- [ ] Bukti kesepakatan 5.4.
- [x] BPMN as-is dan to-be format BPMN 2.0; lihat `../bpmn/`.
- [ ] ERD dan kamus data final.
- [ ] Lembar UAT bertanda tangan.
- [ ] Kuesioner SUS dan rekap skor.
- [ ] Bukti baseline dan pengukuran indikator.
- [ ] Berita acara serah terima.
- [ ] Logbook bimbingan.
- [ ] Tabel kontribusi anggota.
- [ ] Tangkapan layar aplikasi.
- [ ] Potongan kode penting.
- [ ] User manual.
- [x] Tautan repositori (publik).
- [ ] Tautan aplikasi daring.
