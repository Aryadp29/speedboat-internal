# Section 6 — Analisis dan Perancangan Proses Bisnis

**Penanggung jawab utama:** [SIA]
**Status:** draf kerja. BPMN as-is wajib diverifikasi melalui observasi
Instrumen 2. BPMN to-be wajib divalidasi mitra pada 6.4.

> **Catatan notasi.** Diagram pada dokumen kerja ini digambar dengan Mermaid
> agar mudah ditinjau di Git. Berkas **BPMN 2.0** yang menjadi rujukan ada di
> [`bpmn/`](bpmn/README.md) beserta gambar PNG/SVG. Mermaid dipertahankan untuk
> tinjauan cepat dan harus diperbarui bila BPMN berubah. Simbol Mermaid mengikuti
> maksud BPMN: persegi = task, belah ketupat = gateway, dan subgraph = lane aktor.

## 6.1 Proses bisnis as-is

Empat proses diamati: operasional harian, pelaporan, perawatan, dan
perencanaan. Setiap aktivitas yang menjadi sumber masalah diberi anotasi kode
`M-xx`.

### 6.1.1 As-is operasional harian

```mermaid
flowchart LR
  subgraph Owner
    A01["Menentukan jadwal dan kru secara lisan atau WhatsApp"]
    A06["Menyalin laporan ke buku atau Excel"]
    A07["Menanyakan laporan yang belum lengkap"]
  end
  subgraph Sopir
    A02["Mencatat jam berangkat dan tiba di buku pribadi"]
    A05["Melaporkan hasil trip melalui WhatsApp"]
  end
  subgraph ABK
    A03["Mencatat penumpang dan BBM di buku"]
    A04["Mengumpulkan nota fisik"]
  end
  A01 --> A02
  A01 --> A03
  A02 --> J1{"Gabung laporan"}
  A03 --> A04
  A04 --> J1
  J1 --> A05
  A05 --> A06
  A06 --> A07
  A07 --> A02
  N01["M-01 pencatatan ganda dan media terpisah"] -.-> A02
  N02["M-01 angka penumpang dan BBM tidak satu baris"] -.-> A03
  N03["M-02 laporan dipakai tanpa verifikasi"] -.-> A06
```

`J1` adalah _parallel gateway_ yang ditambahkan pada BPMN 2.0 untuk menyatakan
bahwa laporan sopir dan nota ABK harus sama-sama terkumpul sebelum dilaporkan.
Gateway ini tidak menambah aktivitas baru.

| No   | Aktivitas                     | Aktor      | Media/dokumen   | Kode masalah | Bukti                                            |
| ---- | ----------------------------- | ---------- | --------------- | ------------ | ------------------------------------------------ |
| A-01 | Menentukan jadwal dan kru     | Owner      | Lisan, WhatsApp | —            | `[PERLU DATA MITRA: Instrumen 2]`                |
| A-02 | Mencatat jam aktual           | Sopir      | Buku pribadi    | M-01         | `[PERLU DATA MITRA: observasi dan foto buku]`    |
| A-03 | Mencatat penumpang dan BBM    | ABK        | Buku            | M-01         | `[PERLU DATA MITRA: observasi]`                  |
| A-04 | Mengumpulkan nota             | ABK        | Nota fisik      | M-01         | `[PERLU DATA MITRA: foto nota]`                  |
| A-05 | Melaporkan hasil trip         | Sopir, ABK | WhatsApp        | M-01         | `[PERLU DATA MITRA: tangkapan layar disamarkan]` |
| A-06 | Menyalin laporan              | Owner      | Buku, Excel     | M-01, M-02   | `[PERLU DATA MITRA: file rekap]`                 |
| A-07 | Menanyakan kekurangan laporan | Owner      | WhatsApp        | M-02         | `[PERLU DATA MITRA: wawancara]`                  |

### 6.1.2 As-is pelaporan dan rekap

```mermaid
flowchart LR
  subgraph Owner
    B01["Membuka catatan dan pesan WhatsApp"]
    B02["Mengumpulkan nota dan catatan kru"]
    B03["Menghitung penumpang, BBM, dan biaya secara manual"]
    B04["Menyalin hasil ke Excel"]
    B05["Memeriksa selisih dan mengoreksi"]
    B06["Menyusun laporan untuk pemilik"]
  end
  B01 --> B02 --> B03 --> B04 --> B05 --> B06
  B05 --> B03
  N04["M-03 rekap manual dan rumus berbeda"] -.-> B03
  N05["M-03 data trip batal atau belum lengkap ikut dihitung"] -.-> B04
  N06["M-03 laporan terlambat"] -.-> B06
```

| No   | Aktivitas            | Aktor | Media/dokumen    | Kode masalah | Bukti                                         |
| ---- | -------------------- | ----- | ---------------- | ------------ | --------------------------------------------- |
| B-01 | Mengumpulkan catatan | Owner | WhatsApp, buku   | M-03         | `[PERLU DATA MITRA: Instrumen 2]`             |
| B-02 | Mengumpulkan nota    | Owner | Nota fisik       | M-03         | `[PERLU DATA MITRA: observasi]`               |
| B-03 | Menghitung manual    | Owner | Kalkulator, buku | M-03         | `[PERLU DATA MITRA: observasi]`               |
| B-04 | Menyalin ke Excel    | Owner | Excel            | M-03         | `[PERLU DATA MITRA: file Excel satu periode]` |
| B-05 | Memeriksa selisih    | Owner | Excel            | M-03         | `[PERLU DATA MITRA: wawancara]`               |
| B-06 | Menyusun laporan     | Owner | Excel, cetak     | M-03         | `[PERLU DATA MITRA: contoh laporan]`          |

### 6.1.3 As-is perawatan kapal

```mermaid
flowchart LR
  subgraph Sopir
    C01["Melaporkan kendala secara lisan atau WhatsApp"]
  end
  subgraph Owner
    C02["Menghubungi bengkel"]
    C03["Menyetujui perbaikan"]
    C04["Menyimpan nota bengkel secara terpisah"]
    C05["Mengingat riwayat perawatan"]
  end
  subgraph Bengkel
    C06["Melakukan perbaikan"]
  end
  C01 --> C02 --> C03 --> C06 --> C04 --> C05
  N07["M-04 kendala trip tidak terhubung perbaikan"] -.-> C01
  N08["M-04 riwayat dan biaya tidak terakumulasi"] -.-> C04
  N09["M-04 riwayat bergantung ingatan"] -.-> C05
```

| No   | Aktivitas            | Aktor   | Media/dokumen   | Kode masalah | Bukti                                   |
| ---- | -------------------- | ------- | --------------- | ------------ | --------------------------------------- |
| C-01 | Melaporkan kendala   | Sopir   | Lisan, WhatsApp | M-04         | `[PERLU DATA MITRA: Instrumen 2]`       |
| C-02 | Menghubungi bengkel  | Owner   | Telepon         | —            | `[PERLU DATA MITRA: wawancara]`         |
| C-03 | Menyetujui perbaikan | Owner   | Lisan           | —            | `[PERLU DATA MITRA: wawancara]`         |
| C-04 | Menyimpan nota       | Owner   | Map fisik       | M-04         | `[PERLU DATA MITRA: foto nota bengkel]` |
| C-05 | Mengingat riwayat    | Owner   | Ingatan         | M-04         | `[PERLU DATA MITRA: wawancara]`         |
| C-06 | Melakukan perbaikan  | Bengkel | —               | —            | `[PERLU DATA MITRA: observasi]`         |

### 6.1.4 As-is perencanaan penumpang dan BBM

```mermaid
flowchart LR
  subgraph Owner
    D01["Memperkirakan penumpang dari pengalaman"]
    D02["Memperkirakan kebutuhan BBM"]
    D03["Menentukan kapal dan kru"]
    D04["Mengubah rencana mendadak saat ramai"]
  end
  D01 --> J2{"Gabung perkiraan"}
  D02 --> J2
  J2 --> D03
  D03 --> D04
  D04 --> D01
  N10["M-05 perkiraan tanpa data historis"] -.-> D01
  N11["M-05 BBM diperkirakan tanpa pola"] -.-> D02
  N12["M-05 perubahan mendadak tidak dievaluasi"] -.-> D04
```

`J2` adalah _parallel gateway_ yang menyatakan bahwa perkiraan penumpang dan
BBM sama-sama diperlukan sebelum kapal dan kru ditentukan.

| No   | Aktivitas                 | Aktor | Media/dokumen | Kode masalah | Bukti                             |
| ---- | ------------------------- | ----- | ------------- | ------------ | --------------------------------- |
| D-01 | Memperkirakan penumpang   | Owner | Pengalaman    | M-05         | `[PERLU DATA MITRA: Instrumen 2]` |
| D-02 | Memperkirakan BBM         | Owner | Pengalaman    | M-05         | `[PERLU DATA MITRA: wawancara]`   |
| D-03 | Menentukan kapal dan kru  | Owner | Lisan         | —            | `[PERLU DATA MITRA: observasi]`   |
| D-04 | Mengubah rencana mendadak | Owner | WhatsApp      | M-05         | `[PERLU DATA MITRA: wawancara]`   |

## 6.2 Proses bisnis to-be

Perubahan tergolong **besar** karena muncul aktor sistem, titik keputusan baru
(verifikasi/pengembalian/pembatalan), dan aktivitas yang dihapus (salin ulang
catatan). Karena itu BPMN to-be digambar lengkap.

```mermaid
flowchart TD
  Start((Mulai)) --> T01["Owner membuka pelayaran hari ini"]
  T01 --> S01["Sistem membuat pelayaran dan trip otomatis"]
  S01 --> T02["Owner menugaskan kapal, sopir, ABK, dan pencatat"]
  T02 --> G1{"Trip beroperasi? (OR)"}

  G1 -- Tidak --> T06C["Owner membatalkan trip dengan alasan"]
  T06C --> S05["Sistem mengeluarkan trip dari laporan dan antrean"]
  S05 --> S07["Sistem mencatat audit"]
  S07 --> End((Selesai))

  G1 -- Ya --> T03["Sopir mengisi jam aktual dan kendala"]
  G1 -- Ya --> T04["ABK pencatat mengisi penumpang, BBM, pengeluaran, dan nota"]
  T03 --> J3{"Gabung laporan"}
  T04 --> J3
  J3 --> S02["Sistem menghitung status kelengkapan"]
  S02 --> G2{"Laporan sopir dan ABK lengkap?"}
  G2 -- Belum --> T03
  G2 -- Ya --> T05["Owner memeriksa laporan dan foto nota"]
  T05 --> G3{"Keputusan Owner"}

  G3 -- Verifikasi --> S03["Sistem mengunci data dan mencatat audit"]
  S03 --> S04["Sistem menyusun dasbor dan laporan terverifikasi"]
  S04 --> S06["Sistem menghasilkan prediksi dan evaluasi"]
  S06 --> T08["Owner memakai dasbor dan prediksi"]
  T08 --> End

  G3 -- Kembalikan --> T06B["Owner mengembalikan laporan dengan catatan"]
  T06B --> S07B["Sistem mencatat audit dan mengembalikan status"]
  S07B --> T03

  G3 -- Batalkan --> T06C

  T07["Owner mencatat perawatan kapal"] --> S07C["Sistem menyimpan dan mencatat audit"]
  S07C --> S04

  N13["Aktivitas baru atau berubah"] -.-> S02
  N14["Aktivitas dihapus: salin ulang catatan manual"] -.-> T05
```

Gateway pada BPMN 2.0:

| Gateway                | Jenis     | Maksud                                                                 |
| ---------------------- | --------- | ---------------------------------------------------------------------- |
| `Gateway_G1`           | Inclusive | Trip beroperasi; sopir dan ABK sama-sama mengisi, atau trip dibatalkan |
| `Gateway_Join_Laporan` | Parallel  | Menunggu laporan sopir dan ABK sebelum sistem menghitung kelengkapan   |
| `Gateway_G2`           | Exclusive | Memilih jalur laporan lengkap atau kembali ke pengisian                |
| `Gateway_G3`           | Exclusive | Memilih verifikasi, pengembalian, atau pembatalan                      |
| `Gateway_Join_A05`     | Parallel  | Menunggu catatan sopir dan nota ABK sebelum laporan dikirim            |
| `Gateway_Join_D03`     | Parallel  | Menunggu perkiraan penumpang dan BBM sebelum menentukan kapal dan kru  |
| `Gateway_A08`, `D05`   | Exclusive | Menyatakan titik keputusan yang sudah ada pada proses as-is            |

Jalur `Belum` pada `Gateway_G2` digambarkan kembali ke T-03 sebagai wakil
pengisian ulang; pada aplikasi, pengguna diarahkan ke laporan yang belum lengkap
(tidak hanya laporan sopir). Hal yang sama berlaku untuk `Gateway_A08` yang
kembali ke A-02.

Pemetaan aktivitas to-be:

| Kode | Aktivitas to-be                                      | Aktor  | Jenis          | KF           |
| ---- | ---------------------------------------------------- | ------ | -------------- | ------------ |
| T-01 | Membuka pelayaran hari ini                           | Owner  | Task pengguna  | KF-06        |
| T-02 | Menugaskan kru                                       | Owner  | Task pengguna  | KF-07        |
| T-03 | Mengisi jam aktual dan kendala                       | Sopir  | Task pengguna  | KF-08        |
| T-04 | Mengisi penumpang, BBM, pengeluaran, nota            | ABK    | Task pengguna  | KF-09        |
| T-05 | Memeriksa laporan dan nota                           | Owner  | Task pengguna  | KF-10        |
| T-06 | Memutuskan verifikasi, pengembalian, atau pembatalan | Owner  | Gateway + task | KF-10–KF-12  |
| T-07 | Mencatat perawatan                                   | Owner  | Task pengguna  | KF-13        |
| T-08 | Memakai dasbor dan prediksi                          | Owner  | Task pengguna  | KF-14–KF-16  |
| S-01 | Membuat pelayaran dan trip otomatis                  | Sistem | System task    | KF-06        |
| S-02 | Menghitung status kelengkapan                        | Sistem | System task    | KF-09, KF-10 |
| S-03 | Mengunci data dan mencatat audit                     | Sistem | System task    | KF-10, KF-17 |
| S-04 | Menyusun dasbor dan laporan                          | Sistem | System task    | KF-14, KF-15 |
| S-05 | Mengeluarkan trip batal                              | Sistem | System task    | KF-12        |
| S-06 | Menghasilkan prediksi dan evaluasi                   | Sistem | System task    | KF-16        |
| S-07 | Mencatat audit                                       | Sistem | System task    | KF-17        |

### 6.2.1 Tabel perubahan proses

| Aktivitas as-is                                | Perubahan pada to-be                                                                             | Kode masalah |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------ |
| A-01 Menentukan jadwal dan kru secara lisan    | Owner membuka pelayaran; sistem membuat dua pelayaran dan trip; Owner menugaskan kru di aplikasi | M-01         |
| A-02–A-03 Mencatat di buku terpisah            | Sopir dan ABK mengisi satu formulir per trip pada aplikasi                                       | M-01         |
| A-04 Nota fisik dikumpulkan                    | Foto nota diunggah dan disajikan hanya kepada pengguna berwenang                                 | M-01, M-02   |
| A-05 Melaporkan via WhatsApp                   | Laporan langsung tersimpan dan terlihat Owner                                                    | M-01, M-03   |
| A-06 Menyalin laporan ke buku/Excel            | Dihapus; rekap dihitung sistem                                                                   | M-01, M-03   |
| A-07 Menanyakan kekurangan                     | Status kelengkapan dan antrean verifikasi tampil otomatis                                        | M-02         |
| B-03–B-05 Menghitung dan memeriksa manual      | Agregasi laporan dihitung dari trip terverifikasi                                                | M-03         |
| C-04–C-05 Menyimpan nota dan mengingat riwayat | Catatan perawatan tersimpan per kapal dan dapat difilter                                         | M-04         |
| D-01–D-02 Memperkirakan dari pengalaman        | Prediksi tujuh hari dari riwayat terverifikasi, dievaluasi MAE/MAPE                              | M-05         |
| Tidak ada                                      | Titik keputusan verifikasi, pengembalian, dan pembatalan                                         | M-02         |

## 6.3 Kebutuhan fungsional dan nonfungsional

### 6.3.1 Kebutuhan fungsional

| Kode  | Kebutuhan fungsional                                                                              | Aktor             | Sumber                     | Prioritas |
| ----- | ------------------------------------------------------------------------------------------------- | ----------------- | -------------------------- | --------- |
| KF-01 | Sistem mengautentikasi pengguna, mengelola sesi, dan menolak akses tanpa sesi                     | Owner, Sopir, ABK | M-02; T-01                 | Wajib     |
| KF-02 | Sistem mengelola akun, role, status aktif, dan reset password                                     | Owner             | M-02; prasyarat T-02       | Wajib     |
| KF-03 | Sistem mengelola data kapal, kapasitas, status, dan masa berlaku dokumen                          | Owner             | M-01; prasyarat T-01, T-02 | Wajib     |
| KF-04 | Sistem mengelola rute, asal-tujuan, dan tarif                                                     | Owner             | M-03; prasyarat T-02       | Wajib     |
| KF-05 | Sistem mengelola jadwal keberangkatan dan kepulangan                                              | Owner             | M-01; prasyarat T-01       | Wajib     |
| KF-06 | Sistem membuat pelayaran dan trip harian otomatis saat halaman dibuka                             | Sistem            | M-01; S-01                 | Wajib     |
| KF-07 | Sistem menugaskan satu kapal, satu sopir, 2–3 ABK, dan satu pencatat                              | Owner             | M-01, M-02; T-02           | Wajib     |
| KF-08 | Sopir mengisi jam berangkat, jam tiba, dan kendala                                                | Sopir             | M-01, M-04; T-03           | Wajib     |
| KF-09 | ABK pencatat mengisi penumpang, BBM, pengeluaran lain, foto nota, dan membatalkan pengeluaran     | ABK               | M-01, M-03; T-04           | Wajib     |
| KF-10 | Owner memverifikasi trip lengkap dan sistem mengunci data                                         | Owner             | M-02; T-05, S-03           | Wajib     |
| KF-11 | Owner mengembalikan laporan dengan catatan wajib                                                  | Owner             | M-02; T-06                 | Wajib     |
| KF-12 | Owner membatalkan trip dengan alasan dan sistem mengeluarkannya dari laporan                      | Owner             | M-02, M-03; T-06, S-05     | Wajib     |
| KF-13 | Owner mencatat dan mengoreksi riwayat perawatan kapal                                             | Owner             | M-04; T-07                 | Wajib     |
| KF-14 | Owner melihat dasbor 30 hari: penumpang, pendapatan, biaya, laba, tren, komposisi, performa kapal | Owner             | M-03; S-04                 | Wajib     |
| KF-15 | Owner melihat laporan terverifikasi dengan filter tanggal dan kapal                               | Owner             | M-03; S-04                 | Wajib     |
| KF-16 | Owner melihat prediksi penumpang dan BBM tujuh hari serta MAE/MAPE                                | Owner             | M-05; S-06                 | Wajib     |
| KF-17 | Sistem mencatat aksi kritis ke audit log beserta aktor dan waktu                                  | Sistem            | M-02; S-07                 | Wajib     |

Tidak ada KF berprioritas **Sebaiknya** atau **Opsional** pada versi ini. Jika
waktu pengujian terbatas, jangan menurunkan prioritas KF Wajib; kurangi cakupan
variasi, bukan kewajibannya.

### 6.3.2 Kebutuhan nonfungsional

| Kode   | Kategori             | Kebutuhan nonfungsional                                                         | Ukuran yang dapat diuji                                                                                   | Sumber              |
| ------ | -------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------- |
| KNF-01 | Keamanan akses       | Hanya pengguna terdaftar dengan role sesuai yang dapat membuka halaman dan data | 100% permintaan tanpa sesi diarahkan ke login; 0 akses lintas role berhasil                               | M-02; Instrumen 1   |
| KNF-02 | Keamanan berkas      | Foto nota hanya dapat dibuka pengguna yang berhak                               | 100% permintaan pengguna lain mendapat 404; berkas di luar `public/`; tipe diverifikasi dari signature    | M-01                |
| KNF-03 | Integritas data      | Data terverifikasi tidak dapat diubah tanpa pengembalian                        | 100% percobaan ubah langsung ditolak; 0 data terverifikasi berubah                                        | M-02                |
| KNF-04 | Auditabilitas        | Aksi kritis tercatat dengan aktor, waktu, entitas, dan ID                       | 100% aksi verifikasi, pengembalian, pembatalan, perawatan, dan perubahan pengeluaran memiliki baris audit | M-02                |
| KNF-05 | Kinerja              | Halaman utama terbuka cepat pada data satu semester                             | p95 waktu muat `/owner`, `/owner/reports`, `/owner/predictions` ≤ 3 detik pada jaringan lokal             | M-03; pertanyaan 30 |
| KNF-06 | Responsivitas        | Aplikasi dapat digunakan pada ponsel kru                                        | Tidak ada scroll horizontal pada lebar 360 px; seluruh tugas utama dapat diselesaikan                     | M-01; pertanyaan 30 |
| KNF-07 | Ketersediaan         | Aplikasi melaporkan status sehat dan dapat dipulihkan                           | `GET /api/health` 200 saat DB sehat dan 503 saat DB mati; backup dan restore diuji                        | M-02                |
| KNF-08 | Kemudahan penggunaan | Pengguna mitra dapat menyelesaikan tugas utama setelah pelatihan singkat        | Skor SUS ≥ 68; 100% tugas UAT selesai tanpa bantuan                                                       | M-01                |
| KNF-09 | Kompatibilitas       | Aplikasi berjalan pada browser umum                                             | Chrome, Edge, Firefox, Safari dua versi terakhir; Chrome Android                                          | M-01; pertanyaan 30 |

KNF tanpa angka seperti “aplikasi cepat” atau “mudah digunakan” tidak dipakai.
Setiap KNF memiliki metode pengujian pada 8.7.

## 6.4 Validasi analisis kepada mitra

| Tanggal              | Pihak mitra yang hadir | Materi                         | Koreksi mitra        | Revisi yang dilakukan | Bukti                |
| -------------------- | ---------------------- | ------------------------------ | -------------------- | --------------------- | -------------------- |
| `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]`   | BPMN as-is, BPMN to-be, KF/KNF | `[PERLU DATA MITRA]` | `[PERLU DATA MITRA]`  | `[PERLU DATA MITRA]` |

Validasi minimal membahas:

1. Apakah urutan aktivitas as-is sesuai kenyataan, bukan penjelasan lisan.
2. Apakah aktor pada to-be sama dengan pengguna nyata.
3. Apakah istilah pada aplikasi memakai istilah mitra (“trip”, “pelayaran”,
   “ABK”, “nota”).
4. Apakah perangkat dan sinyal mitra mendukung aplikasi web.
5. Apakah KNF-05 dan KNF-06 realistis pada kondisi lapangan.

Hasil revisi ini menjadi dasar Section 7 dan 8. Setelah disetujui, perubahan
ruang lingkup harus diberi tanda dan tidak disisipkan diam-diam.
