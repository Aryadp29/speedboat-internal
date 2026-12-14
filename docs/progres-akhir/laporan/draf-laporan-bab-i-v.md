# Laporan Akhir Capstone Project

> **Status dokumen:** draf naskah BAB I–V yang disusun dari Section 4–11. Angka
> yang belum memiliki bukti mitra tetap ditandai `[PERLU DATA MITRA]`,
> `[PERLU DATA TIM]`, `[BELUM]`, atau `[BELUM DIUKUR]`. Dokumen ini belum
> menggantikan laporan final dan belum disetujui dosen pembimbing.

## BAB I PENDAHULUAN

### 1.1 Latar Belakang

Sriwijaya Makarti adalah usaha jasa transportasi air yang beroperasi di Desa
Makarti Jaya. Usaha ini telah berjalan sejak 2005 dan kini mengelola empat unit
speedboat, dengan dua unit yang beroperasi. Struktur kerjanya sederhana: satu
pemilik, satu pengemudi yang merangkap admin, dan tiga anak buah kapal (ABK).
Pemilik mengawasi operasional dan menerima setoran harian, sedangkan pengemudi
menerima pembayaran penumpang, membeli bahan bakar, menghitung sisa uang, dan
menyetorkannya.

Proses operasional harian berlangsung tanpa catatan tertulis. Penumpang membayar
tunai kepada pengemudi di atas speedboat tanpa tiket atau kuitansi. Pada sore
hari, pengemudi memotong uang penerimaan untuk membeli bahan bakar, menghitung
sisa uang dari ingatan, lalu menyerahkan setoran kepada pemilik. Pemilik menerima
setoran dan menanyakan rincian secara lisan. Tidak ada buku, lembar Excel,
aplikasi, atau rekap tertulis yang dapat dipakai sebagai pembanding. Wawancara
dan observasi awal menunjukkan bahwa seluruh angka hanya berada dalam ingatan
pengemudi.

Kondisi tersebut menimbulkan tiga masalah yang saling terkait. Pertama, uang
masuk dan uang keluar tidak tercatat sehingga pendapatan kotor, biaya bahan
bakar, dan pendapatan bersih tidak dapat dipastikan. Kedua, setoran tidak
memiliki data pembanding sehingga selisih hanya diselesaikan melalui hitung ulang
dan diskusi lisan. Ketiga, rekap dan laporan tidak tersedia, sehingga pemilik
terlambat mengetahui kondisi biaya dan pendapatan. Ketiga masalah ini sejalan
dengan kandidat K1–K3 pada Instrumen 3 dan diperkuat oleh Instrumen 1–2.

Aplikasi yang dirancang pada proyek ini adalah sistem manajemen internal berbasis
web dengan tiga peran: Owner, Sopir, dan ABK. Aplikasi mencatat pembayaran dan
pengeluaran per trip, memisahkan bahan bakar dari pendapatan, memverifikasi dan
mengunci data, menyusun dasbor dan laporan dari satu sumber data, serta mencatat
jejak audit. Dengan demikian, masalah M-01 sampai M-03 dijawab melalui perubahan
cara pencatatan, bukan melalui penambahan administrasi di atas pekerjaan yang
sudah ada.

Dua kebutuhan lain, yaitu riwayat perawatan kapal (M-04) dan perkiraan penumpang
serta bahan bakar (M-05), disediakan sebagai fitur pendukung. Keduanya belum
memiliki kandidat pada Instrumen 3 dan karena itu tidak dijadikan dasar penilaian
ketercapaian masalah mitra. Status ini dinyatakan terbuka agar ruang lingkup
proyek tidak melebihi bukti yang tersedia.

### 1.2 Rumusan Masalah

Berdasarkan uraian di atas, rumusan masalah proyek ini adalah:

1. Bagaimana merancang dan membangun aplikasi yang mencatat uang masuk dan uang
   keluar per trip sehingga tidak lagi bergantung pada ingatan sopir pada
   Speedboat Sriwijaya Makarti? (M-01)
2. Bagaimana memastikan data operasional hanya dipakai setelah diverifikasi,
   terkunci, dan memiliki jejak audit? (M-02)
3. Bagaimana menyusun laporan penumpang, pendapatan, dan biaya secara konsisten
   dari satu sumber data? (M-03)
4. Bagaimana mencatat dan menelusuri riwayat serta biaya perawatan setiap kapal?
   (M-04, fitur pendukung)
5. Bagaimana memanfaatkan data historis terverifikasi untuk memperkirakan
   penumpang dan bahan bakar tujuh hari ke depan? (M-05, fitur pendukung)

Rumusan M-04 dan M-05 tidak berasal dari kandidat masalah mitra pada Instrumen 3.
Keduanya ditulis sebagai pertanyaan pengembangan dan wajib dibaca bersama catatan
keterbatasan pada Bab IV.

### 1.3 Tujuan Perancangan

Tujuan proyek dirumuskan dengan kriteria SMART agar dapat diukur.

| Kode | Tujuan                                                                                                             | Ukuran                           | Target                                         | Waktu                          |
| ---- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------- | ---------------------------------------------- | ------------------------------ |
| M-01 | Menyediakan satu input operasional per trip oleh Sopir dan ABK sehingga setiap pembayaran dan pengeluaran tercatat | Satu formulir per peran          | Jumlah transaksi tanpa catatan turun menjadi 0 | Akhir semester gasal 2026/2027 |
| M-02 | Menerapkan verifikasi Owner, penguncian data, dan audit log untuk seluruh perubahan kritis                         | Aturan verifikasi dan penguncian | 100% trip terverifikasi tidak dapat diubah     | Akhir semester gasal 2026/2027 |
| M-03 | Menyediakan dasbor dan laporan terverifikasi dengan filter tanggal dan kapal                                       | Satu sumber agregasi             | Waktu rekap maksimal 10 menit                  | Akhir semester gasal 2026/2027 |
| M-04 | Mencatat riwayat perawatan per kapal beserta biaya dan tautan trip sumber                                          | Satu catatan per pekerjaan       | 100% pekerjaan perawatan tercatat              | Akhir semester gasal 2026/2027 |
| M-05 | Menghasilkan prediksi penumpang dan bahan bakar tujuh hari serta evaluasi MAE/MAPE                                 | Tujuh hari ke depan              | MAE dan MAPE dihitung terhadap data aktual     | Akhir semester gasal 2026/2027 |

Target pada M-03, M-04, dan M-05 masih berupa usulan teknis. Angka final harus
disepakati bersama mitra sebelum pengukuran indikator dilakukan.

### 1.4 Batasan Masalah

Batasan ruang lingkup proyek adalah sebagai berikut.

**Termasuk:**

- Autentikasi dan otorisasi tiga peran: Owner, Sopir, dan ABK.
- Master data akun, kapal, rute, dan jadwal.
- Pembuatan pelayaran dan trip harian otomatis saat halaman dibuka.
- Penugasan kapal, sopir, dua sampai tiga ABK, dan satu pencatat.
- Laporan Sopir berupa jam aktual dan kendala.
- Laporan ABK berupa jumlah penumpang, bahan bakar, pengeluaran lain, foto nota,
  dan pembatalan pengeluaran.
- Verifikasi, pengembalian, pembatalan trip, dan penguncian data.
- Riwayat perawatan kapal dan biayanya.
- Dasbor Owner, laporan terverifikasi, dan prediksi tujuh hari.
- Audit log untuk aksi kritis.

**Tidak termasuk:**

- Pemesanan penumpang, e-tiket, pembayaran daring, dan akun penumpang.
- Aplikasi mobile native.
- Integrasi WhatsApp, email, atau payment gateway.
- Pemindaian nota otomatis (OCR).
- Pengingat perawatan berkala dan jadwal servis.
- Ekspor CSV/Excel.
- Manajemen gaji, absensi, dan inventaris suku cadang.

Batasan teknis: aplikasi berupa web, berjalan pada satu instance, menyimpan foto
nota di disk lokal, dan belum memiliki penjadwalan prediksi otomatis. Batasan
data: aplikasi hanya menyimpan jumlah penumpang, bukan identitas penumpang.

## BAB II TINJAUAN PUSTAKA

### 2.1 Landasan Teori

Teori yang dipakai pada laporan ini dipilih karena langsung digunakan pada
perancangan atau pembahasan.

| Teori                                       | Sumber            | Dipakai pada                    |
| ------------------------------------------- | ----------------- | ------------------------------- |
| BPMN dan pemodelan proses bisnis            | White & Miers     | 4.1.1, analisis as-is dan to-be |
| Fishbone dan analisis akar masalah          | Kendall & Kendall | 3.1, 4.3                        |
| RAD dan prototipe iteratif                  | Kendall & Kendall | 3.2, 3.3                        |
| UML: use case, activity, sequence           | Kendall & Kendall | 4.1.5                           |
| ERD dan kamus data                          | Inguanez          | 4.1.3                           |
| CRISP-DM untuk pemahaman dan persiapan data | Chapman et al.    | 4.1.2, 4.1.4                    |
| Pengujian black-box dan unit                | Pressman          | 4.2.1, 4.2.2                    |
| System Usability Scale (SUS)                | Brooke            | 4.2.4                           |

BPMN dipakai untuk memisahkan aktivitas, aktor, gateway, dan media pencatatan
pada proses as-is dan to-be. Fishbone dipakai untuk memisahkan penyebab yang
dapat ditangani aplikasi dari penyebab organisasi yang tidak dapat ditangani
aplikasi. RAD dipilih karena istilah dan alur kerja mitra baru pasti setelah
prototipe dilihat. ERD dipakai untuk memastikan setiap angka pada laporan dapat
dihitung dari atribut yang tersimpan. CRISP-DM dipakai terbatas pada pemahaman
dan persiapan data, bukan pada seluruh siklus penambangan data.

### 2.2 Penelitian Terdahulu

Penelitian terdahulu minimal tiga belum diisi. Setiap penelitian harus
menjelaskan masalah yang diselesaikan, metode dan teknologi, persamaan dan
perbedaan dengan proyek ini, serta pelajaran yang diambil.

| No  | Penulis dan tahun  | Masalah dan metode | Persamaan          | Perbedaan          | Pelajaran          |
| --- | ------------------ | ------------------ | ------------------ | ------------------ | ------------------ |
| 1   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| 2   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| 3   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |

## BAB III METODE PENELITIAN

### 3.1 Metode Identifikasi Masalah

Identifikasi masalah dilakukan melalui empat instrumen. Instrumen 1 berupa
wawancara semi-terstruktur kepada Ari sebagai pengemudi yang merangkap admin,
dikonfirmasi kepada Sumarman sebagai pemilik. Instrumen 2 berupa observasi
shadowing di dermaga pada tiga tahap: penerimaan pembayaran, pembelian bahan
bakar, dan setoran harian. Instrumen 3 memuat kandidat masalah K1–K4. Instrumen 4
memuat artefak visual berupa foto kondisi kerja dan kondisi dermaga.

Hasil wawancara dan observasi disusun menjadi kandidat masalah, lalu dianalisis
dengan diagram fishbone. Setiap penyebab diberi tanda apakah dapat ditangani
aplikasi atau tidak. Penyebab organisasi, seperti satu orang merangkap beberapa
tugas, tidak dijadikan dasar fitur, tetapi dicatat sebagai konteks kebutuhan
non-fungsional. Prioritas masalah diambil dari jawaban mitra tentang masalah yang
paling penting, yaitu pencatatan pembayaran dan setoran yang rapi.

Keterbatasan identifikasi dinyatakan terbuka. Jumlah informan utama hanya dua
orang, periode observasi terbatas, dan dua proses, yaitu perawatan serta
perencanaan, belum diobservasi langsung. Wawancara susulan (Instrumen 1b) telah
disiapkan untuk melengkapi dua proses tersebut, tetapi belum dilaksanakan.

### 3.2 Metode Pemecahan Masalah

Metode pengembangan yang dipakai adalah RAD dengan prototipe iteratif. Setiap
iterasi menghasilkan prototipe yang dapat didemonstrasikan dan direvisi bersama
mitra. Alasan pemilihan metode ini adalah kebutuhan mitra dapat dijelaskan
bertahap, istilah operasional baru pasti setelah prototipe dilihat, waktu satu
semester menuntut increment yang dapat diuji, dan antarmuka merupakan bagian
risiko utama.

Waterfall tidak dipilih karena perubahan istilah dan alur masih mungkin terjadi
setelah validasi. RAD murni juga tidak dipakai karena data harus tetap konsisten
dan diaudit, sehingga setiap iterasi melewati validasi, migrasi, dan pengujian.
Perangkat yang dipakai adalah Next.js 16.5.1 dengan React 19 dan TypeScript,
PostgreSQL 16, Prisma 6, Tailwind CSS, Zod, Vitest, dan Playwright.

Iterasi pengembangan dirangkum pada tabel berikut.

| Iterasi | Fase               | Kebutuhan yang dikerjakan | Demo                                         |
| ------- | ------------------ | ------------------------- | -------------------------------------------- |
| 0       | Fondasi            | —                         | Struktur proyek, lint, dan test              |
| 1       | Database dan seed  | —                         | Skema dan data master                        |
| 2       | Autentikasi        | KF-01, KF-02              | Login tiga peran                             |
| 3       | Master data        | KF-03–KF-05               | Kapal, rute, dan jadwal                      |
| 4       | Pelayaran          | KF-06–KF-08               | Pelayaran otomatis, penugasan, laporan sopir |
| 5       | Pengeluaran        | KF-09                     | Laporan ABK dan foto nota                    |
| 6       | Verifikasi         | KF-10–KF-12, KF-17        | Antrean, pengembalian, dan pembatalan        |
| 7       | Perawatan          | KF-13                     | Riwayat dan biaya perawatan                  |
| 8       | Dasbor dan laporan | KF-14, KF-15              | Ringkasan dan filter                         |
| 9       | Prediksi           | KF-16                     | Tujuh hari dan MAE/MAPE                      |
| 10      | Pengerasan         | KNF-01–KNF-09             | CSP, backup, dan health check                |

### 3.3 Langkah-langkah Perancangan

Tahapan perancangan berjalan dari identifikasi masalah sampai serah terima.
Urutannya adalah identifikasi masalah, analisis proses bisnis, pemodelan data,
perancangan aplikasi, implementasi dan pengujian, UAT dan evaluasi, serah terima,
lalu penyusunan matriks keterlacakan dan laporan.

| Tahap                   | Rencana            | Realisasi          | Selisih            | Penyebab           |
| ----------------------- | ------------------ | ------------------ | ------------------ | ------------------ |
| Analisis masalah        | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Perancangan proses      | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Perancangan data        | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Perancangan aplikasi    | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Implementasi inti       | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Implementasi verifikasi | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Implementasi analitik   | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Pengujian               | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| UAT                     | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |
| Serah terima            | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` | `[PERLU DATA TIM]` |

Tanggal pada rencana bersifat indikatif. Realisasi wajib diisi dari logbook
bimbingan, bukan disalin dari rencana.

## BAB IV HASIL DAN PEMBAHASAN

### 4.1 Hasil Perancangan dan Pengembangan

#### 4.1.1 Proses bisnis as-is dan to-be

Empat proses bisnis dipetakan: operasional harian, pelaporan dan rekap,
perawatan kapal, serta perencanaan penumpang dan bahan bakar. Proses operasional
dan pelaporan didukung Instrumen 1–2. Proses perawatan dan perencanaan belum
diobservasi sehingga seluruh kolom buktinya ditandai belum ada bukti instrumen.

Pada proses as-is operasional, Owner menentukan jadwal dan kru, Sopir mengemudikan
speedboat sambil menerima pembayaran tunai, ABK membantu penumpang naik dan turun,
lalu Sopir membeli bahan bakar dari uang penerimaan, menghitung sisa uang secara
manual, dan menyetor serta melapor secara lisan. Tidak ada aktivitas mencatat jam,
jumlah penumpang, atau bahan bakar karena mitra tidak memiliki media pencatatan.
Pada proses pelaporan, Owner meminta angka, Sopir menyebut angka dari ingatan,
Owner menghitung ulang uang fisik, menerima setoran, membahas selisih, lalu
memutuskan berdasarkan ingatan.

Proses to-be menambahkan aktor Sistem, titik keputusan verifikasi, pengembalian,
dan pembatalan, serta menghapus setoran dan rekap tanpa catatan. Owner membuka
pelayaran, sistem membuat pelayaran dan trip otomatis, Owner menugaskan kru,
Sopir mengisi jam aktual dan kendala, ABK mengisi penumpang, bahan bakar,
pengeluaran, dan foto nota. Sistem menghitung kelengkapan, Owner memverifikasi
atau mengembalikan laporan, lalu sistem mengunci data, menyusun dasbor dan
laporan, serta menghasilkan prediksi. BPMN 2.0 as-is dan to-be disertakan sebagai
lampiran.

#### 4.1.2 Kebutuhan fungsional dan nonfungsional

Aplikasi memiliki 17 kebutuhan fungsional wajib (KF-01–KF-17). Kebutuhan tersebut
mencakup autentikasi dan peran, master data akun, kapal, rute, dan jadwal,
pelayaran otomatis, penugasan kru, laporan Sopir dan ABK, verifikasi,
pengembalian, pembatalan, perawatan, dasbor, laporan, prediksi, dan audit log.
Tidak ada KF berprioritas opsional pada versi ini.

| Kelompok KF            | Kode               | Ringkasan                                            |
| ---------------------- | ------------------ | ---------------------------------------------------- |
| Akses dan master data  | KF-01–KF-05        | Login, akun, kapal, rute, dan jadwal                 |
| Operasional harian     | KF-06–KF-09        | Pelayaran, penugasan, laporan Sopir, dan laporan ABK |
| Verifikasi dan kendali | KF-10–KF-12, KF-17 | Verifikasi, pengembalian, pembatalan, dan audit log  |
| Analitik               | KF-13–KF-16        | Perawatan, dasbor, laporan, dan prediksi             |

Kebutuhan nonfungsional berjumlah sembilan (KNF-01–KNF-09): keamanan akses,
keamanan berkas, integritas data, auditabilitas, kinerja, responsivitas,
ketersediaan, kemudahan penggunaan, dan kompatibilitas. Setiap KNF memiliki
ukuran yang dapat diuji. Contohnya, KNF-06 menuntut tidak ada scroll horizontal
pada lebar 360 piksel, sedangkan KNF-05 menuntut p95 waktu muat halaman utama
maksimal tiga detik.

#### 4.1.3 Model data

Model data memakai notasi Crow's Foot dengan 12 entitas: `users`, `vessels`,
`routes`, `schedules`, `voyages`, `voyage_crew`, `trips`, `expenses`, `revenues`,
`maintenance_records`, `predictions`, dan `audit_logs`. Satu pelayaran memiliki
dua trip, yaitu leg berangkat dan pulang. Satu trip dapat memiliki beberapa
pengeluaran dan pendapatan. Satu kapal memiliki banyak catatan perawatan, dan
satu catatan perawatan dapat menaut ke trip sumber kendala.

Kardinalitas utama adalah `vessels` 1 : 0..N `voyages`, `users` 1 : 0..N
`voyages`, `voyages` 1 : 1..N `voyage_crew`, `voyages` 1 : 1..N `trips`,
`trips` 1 : 0..N `expenses`, `trips` 1 : 0..N `revenues`, dan `schedules`
1 : 0..N `predictions`. Kamus data mencantumkan tipe, format, kunci, kewajiban,
dan keterangan setiap atribut. Aturan validasi diterapkan di aplikasi dan
diperkuat di database melalui kolom unik, kunci asing, serta 11 `CHECK`
constraint untuk nominal, liter, kapasitas, dan nilai mustahil lain.

#### 4.1.4 Rancangan informasi dan visualisasi

Kebutuhan informasi mitra dipetakan ke halaman yang sudah ada agar tidak ada
visualisasi tanpa sumber data. Tujuh kebutuhan utama adalah tren penumpang dan
pendapatan 30 hari, komposisi biaya, produktivitas kapal, kinerja periode
tertentu, rincian biaya dan pendapatan per trip, perkiraan penumpang dan bahan
bakar tujuh hari, serta status kelengkapan dan verifikasi data.

Tren waktu ditampilkan dengan grafik area, komposisi biaya dengan grafik
lingkaran tiga bagian, dan perbandingan kapal dengan tabel. Laporan hanya memakai
trip berstatus `terverifikasi`; trip `dibatalkan` dan `menunggu` tidak masuk
angka utama.

#### 4.1.5 Use case dan arsitektur aplikasi

Sistem memiliki 17 use case yang selaras satu-satu dengan 17 KF. Aktornya adalah
Owner, Sopir, ABK, dan Sistem. Sistem bukan pengguna, tetapi digambarkan sebagai
aktor sekunder karena menjalankan pembuatan pelayaran, perhitungan kelengkapan,
penguncian, penyusunan laporan, prediksi, dan audit.

Arsitektur aplikasi terdiri atas browser klien, server Next.js, lapisan service,
lapisan query, dan PostgreSQL. Server menangani React Server Components, Server
Actions, validasi Zod, otorisasi, audit, dan penyajian berkas nota. Foto nota
disimpan di disk di luar folder publik dan hanya dapat diakses melalui endpoint
yang memeriksa hak pengguna. Aplikasi juga menyediakan `GET /api/health` untuk
memeriksa kesehatan aplikasi dan database.

#### 4.1.6 Implementasi antarmuka

Aplikasi memiliki 27 rute halaman untuk tiga peran. Halaman Owner mencakup
dasbor, antrean verifikasi, pelayaran, perawatan, prediksi, laporan, rute,
jadwal, pengguna, dan kapal. Halaman Sopir mencakup dasbor dan detail trip.
Halaman ABK mencakup dasbor dan detail trip. Istilah yang dipakai mengikuti
istilah mitra, yaitu pelayaran, trip, ABK, dan nota.

Tampilan dirancang responsif karena kru memakai ponsel. Pemeriksaan pada lebar
360 piksel menunjukkan tidak ada luapan horizontal pada 14 halaman utama, dan
tabel lebar memakai gulungan di dalam kontainer. Tangkapan layar setiap halaman
belum diambil dan ditandai `[PERLU DATA TIM]`.

#### 4.1.7 Status kebutuhan fungsional

Seluruh 17 KF berstatus selesai diimplementasikan. Beberapa KF memiliki catatan
keterbatasan: rate limit login masih disimpan di memori proses, tarif rute masih
opsional, pembuatan pelayaran bergantung pada halaman yang dibuka, pembatalan
trip bersifat final, foto nota bengkel belum didukung, laporan belum memiliki
ekspor, prediksi memakai rata-rata tertimbang, dan audit belum menyimpan diff
per kolom.

### 4.2 Hasil Pengujian

#### 4.2.1 Pengujian unit dan integrasi

Pengujian unit dan integrasi dijalankan dengan Vitest. Hasilnya 27 berkas dan 150
test lulus pada 12 Desember 2026 melalui perintah `npm run check` yang mencakup
lint, typecheck, dan unit test. Pengujian ujung ke ujung dijalankan dengan
Playwright pada build produksi dan database lokal. Sebanyak 38 skenario lulus
pada proyek `chromium` dan 38 skenario lulus pada proyek `mobile-chromium`
(Pixel 7). Pemeriksaan ulang setelah perbaikan metadata audit, `CHECK`
constraint, dan upgrade Next.js 16.5.1 juga menunjukkan hasil lulus.

#### 4.2.2 Pengujian black-box

Tabel berikut merangkum 35 kasus uji black-box. Status `Lulus` berarti skenario
tercakup oleh test otomatis yang lulus pada eksekusi terakhir.

| Kode  | KF           | Skenario                           | Status      |
| ----- | ------------ | ---------------------------------- | ----------- |
| TC-01 | KF-01        | Login valid                        | Lulus       |
| TC-02 | KF-01        | Password salah                     | Lulus       |
| TC-03 | KF-01        | Akses tanpa sesi                   | Lulus       |
| TC-04 | KF-01        | Sopir membuka area Owner           | Lulus       |
| TC-05 | KF-02        | Tambah akun                        | Lulus       |
| TC-06 | KF-02        | Nonaktifkan akun                   | Lulus       |
| TC-07 | KF-03        | Tambah dan ubah kapal              | Lulus       |
| TC-08 | KF-04, KF-05 | Tambah rute dan jadwal             | Lulus       |
| TC-09 | KF-06        | Buka pelayaran hari ini            | Lulus       |
| TC-10 | KF-07        | Tugaskan kru                       | Lulus       |
| TC-11 | KF-07        | Ubah penugasan setelah ada data    | Lulus       |
| TC-12 | KF-08        | Sopir mengisi jam dan kendala      | Lulus       |
| TC-13 | KF-08        | Jam tiba sebelum berangkat         | Lulus       |
| TC-14 | KF-09        | Laporan ABK lengkap                | Lulus       |
| TC-15 | KF-09        | Nota bertipe tidak didukung        | Lulus       |
| TC-16 | KF-09        | ABK non-pencatat                   | Lulus       |
| TC-17 | KF-10        | Verifikasi trip lengkap            | Lulus       |
| TC-18 | KF-10        | Verifikasi sebelum lengkap         | Lulus       |
| TC-19 | KF-11        | Kembalikan tanpa catatan           | Lulus       |
| TC-20 | KF-11        | Perbaiki laporan yang dikembalikan | Lulus       |
| TC-21 | KF-12        | Batalkan trip tanpa alasan         | Lulus       |
| TC-22 | KF-12        | Batalkan trip terverifikasi        | Lulus       |
| TC-23 | KF-13        | Catat dan ubah perawatan           | Lulus       |
| TC-24 | KF-13        | Tanggal perawatan masa depan       | Lulus       |
| TC-25 | KF-14        | Dasbor Owner                       | Lulus       |
| TC-26 | KF-15        | Filter laporan                     | Lulus       |
| TC-27 | KF-15        | Rentang tanggal terbalik           | Lulus       |
| TC-28 | KF-16        | Prediksi tujuh hari                | Lulus       |
| TC-29 | KF-17        | Audit aksi kritis                  | Lulus       |
| TC-30 | KNF-02       | Nota lintas pengguna               | Lulus       |
| TC-31 | KNF-01       | Header keamanan dan CSP            | Lulus       |
| TC-32 | KNF-07       | Health check                       | Lulus       |
| TC-33 | KNF-06       | Tampilan 360 piksel                | Lulus       |
| TC-34 | KNF-05       | Waktu muat halaman                 | Belum diuji |
| TC-35 | KNF-08       | Skor SUS                           | Belum diuji |

Dua kasus belum diuji karena memerlukan data satu semester dan pengguna mitra.
Keduanya tidak boleh dilaporkan sebagai lulus.

#### 4.2.3 Pengujian kebutuhan nonfungsional

| KNF    | Metode                                 | Target                     | Hasil                                  | Status             |
| ------ | -------------------------------------- | -------------------------- | -------------------------------------- | ------------------ |
| KNF-01 | Uji akses tanpa sesi dan lintas peran  | 0 akses tidak sah          | 6 skenario lulus                       | Terpenuhi sebagian |
| KNF-02 | Uji akses nota oleh pengguna lain      | 100% 404                   | 100% 404 (TC-30)                       | Terpenuhi          |
| KNF-03 | Ubah data terverifikasi lewat service  | 100% ditolak               | `[BELUM DIUKUR]`                       | Belum              |
| KNF-04 | Periksa baris audit setiap aksi kritis | 100% tercatat              | `[BELUM DIUKUR]`                       | Belum              |
| KNF-05 | Lighthouse atau Performance API        | p95 maksimal 3 detik       | `[BELUM DIUKUR]`                       | Belum              |
| KNF-06 | Uji viewport 360×800                   | Tanpa scroll horizontal    | 14/14 halaman, 0 piksel luapan (TC-33) | Terpenuhi          |
| KNF-07 | Matikan database dan uji restore       | 200/503; restore berhasil  | Health lulus; restore `[BELUM DIUKUR]` | Sebagian           |
| KNF-08 | SUS setelah UAT                        | Skor minimal 68            | `[BELUM DIUKUR]`                       | Belum              |
| KNF-09 | Uji browser dua versi terakhir         | Semua tugas utama berjalan | `[BELUM DIUKUR]`                       | Belum              |

KNF-03, KNF-04, KNF-05, KNF-08, dan KNF-09 belum diukur. KNF-03 dan KNF-04
memerlukan pengujian integrasi khusus; KNF-05 memerlukan data satu semester;
KNF-08 dan KNF-09 memerlukan pengguna dan perangkat mitra.

#### 4.2.4 Pengujian usability

Pengujian usability direncanakan pada 3–5 pengguna mitra dengan lima tugas:
melihat tugas hari ini, mengisi laporan, memverifikasi, membatalkan trip, dan
membuka laporan. Setelah itu pengguna mengisi kuesioner SUS sepuluh pertanyaan.
Skor setiap pengguna, tugas yang gagal, dan bantuan yang diberikan wajib
dilaporkan.

| Pengguna | Peran                | Tugas selesai    | Kesulitan        | Skor SUS         |
| -------- | -------------------- | ---------------- | ---------------- | ---------------- |
| P-01     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-02     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-03     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-04     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |
| P-05     | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` | `[BELUM DIUKUR]` |

#### 4.2.5 User Acceptance Test

UAT belum dilaksanakan. Peserta yang disyaratkan adalah minimal satu Owner atau
PIC, satu Sopir, dan satu ABK pencatat. Setiap sesi harus memiliki lembar UAT
bertanda tangan dan bukti foto atau video yang disamarkan.

| Kode   | Skenario                                     | KF    | Hasil     |
| ------ | -------------------------------------------- | ----- | --------- |
| UAT-01 | Masuk sesuai peran dan keluar                | KF-01 | `[BELUM]` |
| UAT-02 | Menambah akun kru dan menonaktifkannya       | KF-02 | `[BELUM]` |
| UAT-03 | Menambah kapal dan mengubah status           | KF-03 | `[BELUM]` |
| UAT-04 | Menambah rute dan tarif                      | KF-04 | `[BELUM]` |
| UAT-05 | Menambah jadwal keberangkatan dan kepulangan | KF-05 | `[BELUM]` |
| UAT-06 | Membuka pelayaran hari ini                   | KF-06 | `[BELUM]` |
| UAT-07 | Menugaskan kapal, sopir, ABK, dan pencatat   | KF-07 | `[BELUM]` |
| UAT-08 | Mengisi jam aktual dan kendala               | KF-08 | `[BELUM]` |
| UAT-09 | Mengisi penumpang, bahan bakar, dan nota     | KF-09 | `[BELUM]` |
| UAT-10 | Memverifikasi trip dan memastikan terkunci   | KF-10 | `[BELUM]` |
| UAT-11 | Mengembalikan laporan dan memperbaikinya     | KF-11 | `[BELUM]` |
| UAT-12 | Membatalkan trip dengan alasan               | KF-12 | `[BELUM]` |
| UAT-13 | Mencatat dan mengoreksi perawatan            | KF-13 | `[BELUM]` |
| UAT-14 | Membaca dasbor 30 hari                       | KF-14 | `[BELUM]` |
| UAT-15 | Memfilter laporan per tanggal dan kapal      | KF-15 | `[BELUM]` |
| UAT-16 | Membaca prediksi dan MAE/MAPE                | KF-16 | `[BELUM]` |
| UAT-17 | Menelusuri siapa dan kapan trip diubah       | KF-17 | `[BELUM]` |

#### 4.2.6 Pengukuran indikator keberhasilan

Indikator diturunkan dari jawaban mitra bahwa keberhasilan berarti selisih
setoran berkurang dan laporan mudah didapat. Baseline wajib diukur sebelum
aplikasi dipakai. Sampai pengukuran dilakukan, seluruh sel hasil tetap kosong.

| Kode | Masalah | Indikator                                       | Baseline             | Setelah aplikasi | Target                | Tercapai? |
| ---- | ------- | ----------------------------------------------- | -------------------- | ---------------- | --------------------- | --------- |
| I-01 | M-01    | Waktu mencatat satu trip                        | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | Maksimal 5 menit      | `[BELUM]` |
| I-02 | M-01    | Entri ulang data operasional                    | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                     | `[BELUM]` |
| I-03 | M-01    | Kelengkapan laporan trip                        | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 100%                  | `[BELUM]` |
| I-04 | M-02    | Trip dipakai tanpa verifikasi                   | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                     | `[BELUM]` |
| I-05 | M-02    | Perubahan data terverifikasi tanpa pengembalian | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                     | `[BELUM]` |
| I-06 | M-02    | Waktu menelusuri audit satu trip                | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | Maksimal 2 menit      | `[BELUM]` |
| I-07 | M-03    | Waktu menyusun rekap bulanan                    | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | Maksimal 10 menit     | `[BELUM]` |
| I-08 | M-03    | Selisih angka laporan dan manual                | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 0                     | `[BELUM]` |
| I-09 | M-03    | Keterlambatan laporan tersedia                  | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | Maksimal 1 hari kerja | `[BELUM]` |
| I-10 | M-04    | Perawatan memiliki catatan biaya                | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | 100%                  | `[BELUM]` |
| I-11 | M-04    | Waktu mencari riwayat perawatan                 | `[PERLU DATA MITRA]` | `[BELUM DIUKUR]` | Maksimal 1 menit      | `[BELUM]` |
| I-12 | M-05    | MAE dan MAPE prediksi penumpang                 | `[BELUM DIUKUR]`     | `[BELUM DIUKUR]` | MAE ≤ 10; MAPE ≤ 20%  | `[BELUM]` |
| I-13 | M-05    | Selisih bahan bakar aktual dan prediksi         | `[BELUM DIUKUR]`     | `[BELUM DIUKUR]` | Maksimal 15%          | `[BELUM]` |

### 4.3 Pembahasan

Masalah M-01 sampai M-03 dapat ditelusuri langsung ke kandidat K1–K3 pada
Instrumen 3. M-01 dijawab dengan satu formulir per trip yang memisahkan
pembayaran dan pengeluaran, termasuk bahan bakar sebagai pengeluaran tersendiri.
M-02 dijawab dengan verifikasi, penguncian, pengembalian, pembatalan, dan audit
log sehingga angka setoran dapat dihitung ulang dan perubahan data dapat
ditelusuri. M-03 dijawab dengan dasbor dan laporan yang dihitung dari satu sumber
data terverifikasi.

Sebaliknya, M-04 dan M-05 tidak memiliki kandidat pada Instrumen 3. Keduanya
berasal dari kebutuhan informasi yang disebut pada Instrumen 1 jawaban 20 dan
dari konteks operasional, bukan dari masalah yang dipilih mitra. Karena panduan
menuntut setiap fitur dapat ditelusuri ke masalah mitra, M-04 dan M-05
dilaporkan sebagai fitur pendukung di luar ruang lingkup masalah yang terbukti.
Fitur tersebut tetap diuji secara teknis melalui KF-13, UC-13, TC-23–TC-24,
UAT-13, KF-16, UC-16, TC-28, dan UAT-16, tetapi tidak dipakai sebagai dasar
penilaian ketercapaian masalah mitra.

Hasil pengujian otomatis menunjukkan bahwa alur utama aplikasi berjalan sesuai
rancangan: 150 unit test dan 38 skenario E2E lulus pada dua konfigurasi
perangkat. Namun, hasil tersebut belum membuktikan manfaat bagi mitra. UAT,
pengukuran baseline, SUS, dan pengukuran ulang indikator belum dilaksanakan.
Oleh karena itu, laporan ini membedakan dengan tegas antara **fitur yang sudah
dibangun dan diuji secara teknis** dan **manfaat yang sudah terbukti di
lapangan**. Klaim manfaat hanya boleh dibuat setelah Bab IV.2.5 dan IV.2.6
memiliki bukti.

Dibandingkan dengan teori RAD, iterasi prototipe berjalan, tetapi validasi mitra
pada beberapa tahap belum terdokumentasi. Dibandingkan dengan BPMN, proses to-be
sudah memisahkan aktor dan gateway dengan jelas, tetapi istilah dan urutan belum
divalidasi mitra. Dibandingkan dengan ERD, seluruh angka laporan dapat dihitung
dari atribut yang tersimpan, tetapi beberapa aturan baru diperkuat di database
setelah audit teknis, bukan sejak awal.

Keterbatasan yang paling memengaruhi hasil adalah keterbatasan data mitra.
Baseline indikator, data satu periode, UAT, dan persetujuan ruang lingkup belum
tersedia. Keterbatasan teknis lain adalah rate limit login di memori proses, foto
nota di disk lokal, prediksi tanpa penjadwalan, rata-rata tertimbang yang belum
memperhitungkan hari libur dan cuaca, pembatalan trip yang final, serta belum
adanya ekspor laporan. Dampak biaya operasional dan risiko adopsi belum dapat
disimpulkan karena aplikasi belum dipasang daring dan belum dipakai mitra.

## BAB V PENUTUP

### 5.1 Kesimpulan

Rumusan masalah M-01 dijawab dengan aplikasi yang menyediakan satu formulir
operasional per trip untuk Sopir dan ABK. Formulir tersebut mencatat pembayaran,
bahan bakar, pengeluaran lain, dan foto nota sehingga uang masuk dan uang keluar
tidak lagi bergantung pada ingatan sopir. Fitur ini telah dibangun dan diuji
melalui TC-09–TC-16. Tingkat manfaatnya belum dapat disimpulkan karena UAT dan
pengukuran I-01–I-03 belum dilaksanakan.

Rumusan masalah M-02 dijawab dengan verifikasi Owner, penguncian data,
pengembalian laporan, pembatalan trip, dan audit log. Data terverifikasi tidak
dapat diubah tanpa prosedur pengembalian, dan aksi kritis tercatat beserta aktor
serta waktunya. Fitur ini diuji melalui TC-17–TC-22 dan TC-29. Pengukuran I-04
sampai I-06 masih menunggu data mitra.

Rumusan masalah M-03 dijawab dengan dasbor dan laporan terverifikasi yang
dihitung dari satu sumber data, dengan filter tanggal dan kapal. Perhitungan
tidak lagi dilakukan dengan rekap manual. Fitur ini diuji melalui TC-25–TC-27.
Waktu penyusunan rekap dan selisih angka (I-07–I-09) belum diukur.

Rumusan masalah M-04 dan M-05 dijawab sebagai fitur pendukung. Riwayat perawatan
dan prediksi penumpang serta bahan bakar tersedia dan diuji secara teknis, tetapi
keduanya tidak memiliki kandidat pada Instrumen 3. Karena itu, keduanya tidak
dapat dinyatakan sebagai masalah mitra yang terselesaikan sampai bukti tambahan
dikumpulkan.

Secara keseluruhan, aplikasi telah dibangun, diuji secara otomatis, dan siap
didemonstrasikan. Kesimpulan tentang manfaat dan ketercapaian indikator belum
dapat diambil sebelum UAT, SUS, dan pengukuran indikator dilaksanakan.

### 5.2 Saran

**Untuk mitra:**

- Melakukan UAT dan memberikan umpan balik tertulis sebelum aplikasi dipakai
  sehari-hari.
- Menetapkan baseline indikator, terutama waktu pencatatan, selisih setoran, dan
  waktu penyusunan rekap.
- Menyepakati definisi laba bersih dan apakah biaya perawatan dialokasikan per
  trip.
- Menyimpan cadangan database dan foto nota di lokasi terpisah.

**Untuk pengembangan berikutnya:**

- Menambahkan pengujian KNF-03, KNF-04, KNF-05, KNF-08, dan KNF-09.
- Menambahkan ekspor laporan, pemulihan pembatalan trip, dan riwayat tugas
  pekerja bila diminta mitra.
- Memindahkan rate limit ke penyimpanan bersama bila aplikasi dijalankan lebih
  dari satu instance.
- Menambahkan penjadwalan prediksi dan variabel hari libur serta cuaca.
- Melengkapi bukti Instrumen 1b untuk M-04 dan M-05 sebelum memperluas ruang
  lingkup.

**Untuk penelitian berikutnya:**

- Mengukur manfaat aplikasi dalam periode yang lebih panjang.
- Membandingkan beberapa model prediksi dan mengevaluasi MAE/MAPE secara
  konsisten.
- Menguji usability pada kondisi sinyal lemah dan perangkat mitra yang
  sebenarnya.

## DAFTAR PUSTAKA

Brooke, J. (1996). SUS: A "quick and dirty" usability scale. Dalam P. W. Jordan,
B. Thomas, B. A. Weerdmeester, & I. L. McClelland (Eds.), _Usability Evaluation
in Industry_ (pp. 189–194). Taylor & Francis.

Chapman, P., Clinton, J., Kerber, R., Khabaza, T., Reinartz, T., Shearer, C., &
Wirth, R. (2000). _CRISP-DM 1.0: Step-by-step data mining guide_. SPSS.

Inguanez, F. _Entity Relationship Modelling: ERD dan kamus data_.

Kendall, K. E., & Kendall, J. E. _Systems Analysis and Design_.

Pressman, R. S. _Software Engineering: A Practitioner's Approach_.

Program Studi Sistem Informasi FST UIN Raden Fatah Palembang. (2025). _Panduan
Pelaksanaan Capstone Project: sistematika laporan, tahapan, penilaian, etika, dan
administrasi_.

White, S. A., & Miers, D. _BPMN Modeling and Reference Guide_.

## LAMPIRAN

| Lampiran                          | Status                                                    |
| --------------------------------- | --------------------------------------------------------- |
| Instrumen 1–4                     | Ringkasan tersedia; transkrip bertanda tangan belum       |
| Instrumen 1b                      | Draf tersedia; belum diisi                                |
| BPMN as-is dan to-be              | Tersedia, tervalidasi sintaks                             |
| ERD dan kamus data                | Tersedia                                                  |
| Use case, activity, sequence      | Tersedia                                                  |
| Lembar UAT                        | Template tersedia; belum dijalankan                       |
| Kuesioner SUS dan rekap skor      | Template tersedia; belum dijalankan                       |
| Baseline dan pengukuran indikator | Template tersedia; belum diukur                           |
| Berita acara serah terima         | Template tersedia; belum ditandatangani                   |
| Logbook bimbingan                 | Belum tersedia                                            |
| Tabel kontribusi anggota          | Tersedia; bukti commit belum dipetakan                    |
| Tangkapan layar aplikasi          | Belum diambil                                             |
| User manual                       | Belum tersedia                                            |
| Tautan repositori                 | <https://github.com/Aryadp29/speedboat-internal> (publik) |
| Tautan aplikasi daring            | Belum tersedia                                            |
