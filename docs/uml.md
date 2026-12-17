# 8.2 Pemodelan Sistem (UML)

Pemodelan UML sistem informasi speedboat Sriwijaya—Makarti Jaya, mencakup use case diagram, deskripsi use case, activity diagram, dan sequence diagram.

## 8.2.1 Use Case Diagram

Aktor pada use case diagram sesuai dengan lane pada BPMN to-be: **Owner**, **Sopir**, **ABK**, dan **Sistem**.

```mermaid
graph TB
    subgraph "Sistem Informasi Speedboat"
        UC01[UC-01: Login dan Autentikasi]
        UC02[UC-02: Kelola Pengguna]
        UC03[UC-03: Kelola Kapal]
        UC04[UC-04: Kelola Rute]
        UC05[UC-05: Kelola Jadwal]
        UC06[UC-06: Generate Pelayaran Harian]
        UC07[UC-07: Tugaskan Kru Pelayaran]
        UC08[UC-08: Isi Laporan Sopir]
        UC09[UC-09: Isi Laporan ABK dan Pengeluaran]
        UC10[UC-10: Verifikasi Trip]
        UC11[UC-11: Kembalikan Laporan]
        UC12[UC-12: Batalkan Trip]
        UC13[UC-13: Kelola Perawatan Kapal]
        UC14[UC-14: Lihat Dashboard]
        UC15[UC-15: Lihat Laporan Terverifikasi]
        UC16[UC-16: Lihat Prediksi]
        UC17[UC-17: Catat Audit Log]
    end
    
    Owner((Owner))
    Sopir((Sopir))
    ABK((ABK))
    Sistem((Sistem))
    
    Owner --> UC01
    Sopir --> UC01
    ABK --> UC01
    
    Owner --> UC02
    Owner --> UC03
    Owner --> UC04
    Owner --> UC05
    Owner --> UC06
    Owner --> UC07
    Owner --> UC10
    Owner --> UC11
    Owner --> UC12
    Owner --> UC13
    Owner --> UC14
    Owner --> UC15
    Owner --> UC16
    
    Sopir --> UC08
    ABK --> UC09
    
    Sistem --> UC06
    Sistem --> UC17
    
    UC10 -.include.-> UC17
    UC11 -.include.-> UC17
    UC12 -.include.-> UC17
    UC07 -.include.-> UC17
    UC02 -.include.-> UC17
```

### Penjelasan Aktor

| Aktor   | Deskripsi                                                                 | Lane BPMN To-Be                     |
|---------|---------------------------------------------------------------------------|-------------------------------------|
| Owner   | Pemilik usaha speedboat, mengelola master data dan memverifikasi laporan | Lane Owner pada semua proses to-be  |
| Sopir   | Pengemudi speedboat, mengisi laporan jam keberangkatan dan kendala        | Lane Sopir pada proses operasional  |
| ABK     | Anak Buah Kapal, mengisi laporan penumpang dan pengeluaran               | Lane ABK pada proses operasional    |
| Sistem  | Sistem otomatis yang menjalankan proses tanpa interaksi manual           | Lane Sistem pada semua proses to-be |

---

## 8.2.2 Deskripsi Use Case

Deskripsi lengkap untuk setiap use case yang terkait KF Wajib (KF-01 sampai KF-17).

### UC-01: Login dan Autentikasi

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-01: Login dan Autentikasi                                              |
| **Aktor**       | Owner, Sopir, ABK                                                         |
| **KF Terkait**  | KF-01                                                                     |
| **Prakondisi**  | Pengguna memiliki akun aktif dengan username dan password                |
| **Alur Utama**  | 1. Pengguna membuka halaman login<br>2. Sistem menampilkan form login<br>3. Pengguna memasukkan username dan password<br>4. Sistem memvalidasi kredensial<br>5. Sistem membuat sesi dan redirect ke halaman sesuai role (Owner → `/owner`, Sopir → `/sopir`, ABK → `/abk`)<br>6. Pengguna melihat halaman utama sesuai role |
| **Alur Alternatif** | **A1**: Kredensial salah<br>- 4a. Sistem menampilkan pesan error "Username atau password salah"<br>- 4b. Kembali ke langkah 3<br><br>**A2**: Rate limit tercapai<br>- 4a. Sistem menolak login dan menampilkan "Terlalu banyak percobaan, coba lagi dalam 15 menit"<br>- 4b. Kembali ke langkah 1<br><br>**A3**: Akun tidak aktif<br>- 4a. Sistem menampilkan "Akun tidak aktif, hubungi Owner"<br>- 4b. Kembali ke langkah 1 |
| **Pascakondisi** | Sesi pengguna tersimpan, pengguna dapat mengakses halaman sesuai role    |

---

### UC-02: Kelola Pengguna

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-02: Kelola Pengguna                                                    |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-02                                                                     |
| **Prakondisi**  | Owner sudah login                                                         |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/users`<br>2. Sistem menampilkan daftar pengguna (Sopir, ABK, Owner)<br>3. Owner memilih "Tambah Pengguna"<br>4. Sistem menampilkan form (nama, username, password, role, telepon)<br>5. Owner mengisi data dan submit<br>6. Sistem menyimpan pengguna baru dan mencatat audit log<br>7. Sistem menampilkan daftar pengguna yang diperbarui |
| **Alur Alternatif** | **A1**: Username sudah ada<br>- 6a. Sistem menampilkan "Username sudah digunakan"<br>- 6b. Kembali ke langkah 4<br><br>**A2**: Edit pengguna<br>- 3a. Owner memilih pengguna dari daftar<br>- 3b. Sistem menampilkan form edit<br>- 3c. Owner mengubah data dan submit<br>- 3d. Sistem menyimpan perubahan dan mencatat audit log<br><br>**A3**: Nonaktifkan pengguna<br>- 3a. Owner mengubah status "aktif" menjadi "tidak aktif"<br>- 3b. Sistem menyimpan perubahan dan pengguna tidak dapat login |
| **Pascakondisi** | Data pengguna tersimpan di database, audit log tercatat                   |

---

### UC-03: Kelola Kapal

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-03: Kelola Kapal                                                       |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-03                                                                     |
| **Prakondisi**  | Owner sudah login                                                         |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/vessels`<br>2. Sistem menampilkan daftar kapal dengan status (aktif/perawatan)<br>3. Owner memilih "Tambah Kapal"<br>4. Sistem menampilkan form (nama, kapasitas, status, tanggal kadaluarsa dokumen)<br>5. Owner mengisi data dan submit<br>6. Sistem menyimpan kapal baru<br>7. Sistem menampilkan daftar kapal yang diperbarui |
| **Alur Alternatif** | **A1**: Nama kapal sudah ada<br>- 6a. Sistem menampilkan "Nama kapal sudah digunakan"<br>- 6b. Kembali ke langkah 4<br><br>**A2**: Edit kapal<br>- 3a. Owner memilih kapal dari daftar<br>- 3b. Sistem menampilkan form edit<br>- 3c. Owner mengubah data (misal: status menjadi "perawatan")<br>- 3d. Sistem menyimpan perubahan<br><br>**A3**: Dokumen kadaluarsa<br>- 2a. Sistem menandai kapal dengan status "dokumen kadaluarsa" jika tanggal kadaluarsa sudah lewat<br>- 2b. Owner melihat peringatan di daftar kapal |
| **Pascakondisi** | Data kapal tersimpan di database                                          |

---

### UC-04: Kelola Rute

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-04: Kelola Rute                                                        |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-04                                                                     |
| **Prakondisi**  | Owner sudah login                                                         |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/routes`<br>2. Sistem menampilkan daftar rute (asal → tujuan, tarif)<br>3. Owner memilih "Tambah Rute"<br>4. Sistem menampilkan form (asal, tujuan, tarif per penumpang)<br>5. Owner mengisi data dan submit<br>6. Sistem menyimpan rute baru<br>7. Sistem menampilkan daftar rute yang diperbarui |
| **Alur Alternatif** | **A1**: Rute sudah ada<br>- 6a. Sistem menampilkan "Rute dengan asal dan tujuan yang sama sudah ada"<br>- 6b. Kembali ke langkah 4<br><br>**A2**: Edit rute<br>- 3a. Owner memilih rute dari daftar<br>- 3b. Sistem menampilkan form edit<br>- 3c. Owner mengubah tarif<br>- 3d. Sistem menyimpan perubahan |
| **Pascakondisi** | Data rute tersimpan di database                                           |

---

### UC-05: Kelola Jadwal

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-05: Kelola Jadwal                                                      |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-05                                                                     |
| **Prakondisi**  | Owner sudah login, minimal ada satu rute                                  |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/schedules`<br>2. Sistem menampilkan daftar jadwal (rute, jam berangkat, arah, nomor pelayaran)<br>3. Owner memilih "Tambah Jadwal"<br>4. Sistem menampilkan form (pilih rute, jam berangkat, arah: berangkat/pulang, nomor pelayaran: 1/2)<br>5. Owner mengisi data dan submit<br>6. Sistem menyimpan jadwal baru<br>7. Sistem menampilkan daftar jadwal yang diperbarui |
| **Alur Alternatif** | **A1**: Jadwal konflik<br>- 6a. Sistem menampilkan "Jadwal untuk rute, arah, dan nomor pelayaran ini sudah ada"<br>- 6b. Kembali ke langkah 4<br><br>**A2**: Edit jadwal<br>- 3a. Owner memilih jadwal dari daftar<br>- 3b. Sistem menampilkan form edit<br>- 3c. Owner mengubah jam berangkat<br>- 3d. Sistem menyimpan perubahan |
| **Pascakondisi** | Data jadwal tersimpan di database                                         |

---

### UC-06: Generate Pelayaran Harian

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-06: Generate Pelayaran Harian                                          |
| **Aktor**       | Owner, Sistem                                                             |
| **KF Terkait**  | KF-06                                                                     |
| **Prakondisi**  | Minimal ada satu jadwal aktif                                             |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/voyages`<br>2. Sistem memeriksa apakah pelayaran untuk tanggal hari ini sudah ada<br>3. Jika belum ada, sistem membuat pelayaran dan trip otomatis berdasarkan jadwal aktif<br>4. Sistem menampilkan daftar pelayaran hari ini (nomor pelayaran, kapal, sopir, ABK, trip berangkat, trip pulang) |
| **Alur Alternatif** | **A1**: Pelayaran sudah ada<br>- 3a. Sistem langsung menampilkan daftar pelayaran yang sudah ada<br><br>**A2**: Tanggal selain hari ini<br>- 1a. Owner memilih tanggal lain melalui date picker<br>- 1b. Sistem memeriksa dan membuat pelayaran jika belum ada untuk tanggal tersebut<br>- 1c. Sistem menampilkan daftar pelayaran untuk tanggal yang dipilih |
| **Pascakondisi** | Pelayaran dan trip untuk hari ini tersimpan di database                  |

---

### UC-07: Tugaskan Kru Pelayaran

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-07: Tugaskan Kru Pelayaran                                             |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-07                                                                     |
| **Prakondisi**  | Pelayaran sudah dibuat (UC-06), ada kapal aktif dan pengguna aktif        |
| **Alur Utama**  | 1. Owner membuka detail pelayaran di `/owner/voyages/[id]`<br>2. Sistem menampilkan form penugasan (kapal, sopir, 2-3 ABK, tandai satu ABK sebagai pencatat)<br>3. Owner memilih kapal dari dropdown (hanya kapal status "aktif")<br>4. Owner memilih sopir dari dropdown (hanya sopir aktif)<br>5. Owner memilih 2-3 ABK dari checkbox (hanya ABK aktif)<br>6. Owner menandai satu ABK sebagai pencatat<br>7. Owner submit penugasan<br>8. Sistem menyimpan penugasan dan mencatat audit log<br>9. Sistem menampilkan detail pelayaran yang diperbarui |
| **Alur Alternatif** | **A1**: Kapal sudah ditugaskan di pelayaran lain pada hari yang sama<br>- 8a. Sistem menampilkan "Kapal sudah ditugaskan di pelayaran lain hari ini"<br>- 8b. Kembali ke langkah 3<br><br>**A2**: Sopir sudah ditugaskan di pelayaran lain pada hari yang sama<br>- 8a. Sistem menampilkan "Sopir sudah ditugaskan di pelayaran lain hari ini"<br>- 8b. Kembali ke langkah 4<br><br>**A3**: ABK sudah ditugaskan di pelayaran lain pada hari yang sama<br>- 8a. Sistem menampilkan "ABK [nama] sudah ditugaskan di pelayaran lain hari ini"<br>- 8b. Kembali ke langkah 5<br><br>**A4**: Edit penugasan<br>- 2a. Owner mengubah penugasan yang sudah ada<br>- 2b. Sistem menyimpan perubahan jika belum ada laporan yang diisi |
| **Pascakondisi** | Kapal, sopir, dan ABK tertugaskan ke pelayaran, audit log tercatat        |

---

### UC-08: Isi Laporan Sopir

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-08: Isi Laporan Sopir                                                  |
| **Aktor**       | Sopir                                                                     |
| **KF Terkait**  | KF-08                                                                     |
| **Prakondisi**  | Sopir sudah login dan tertugaskan ke pelayaran hari ini                   |
| **Alur Utama**  | 1. Sopir membuka halaman `/sopir`<br>2. Sistem menampilkan daftar pelayaran hari ini yang ditugaskan ke sopir<br>3. Sopir memilih pelayaran dan memilih trip (berangkat atau pulang)<br>4. Sistem menampilkan form laporan trip: jam berangkat aktual, jam tiba aktual, catatan kendala<br>5. Sopir mengisi jam berangkat dan jam tiba<br>6. Sopir mengisi catatan kendala (opsional)<br>7. Sopir submit laporan<br>8. Sistem menyimpan laporan sopir dan menghitung status kelengkapan trip<br>9. Sistem menampilkan konfirmasi "Laporan berhasil disimpan" |
| **Alur Alternatif** | **A1**: Trip sudah terverifikasi<br>- 4a. Sistem menampilkan "Trip sudah terverifikasi dan tidak dapat diubah"<br>- 4b. Sopir hanya dapat melihat laporan<br><br>**A2**: Trip dikembalikan Owner<br>- 2a. Sistem menampilkan badge "Dikembalikan" pada trip<br>- 2b. Sopir melihat catatan Owner di form<br>- 2c. Sopir memperbaiki laporan sesuai catatan<br>- 2d. Sopir submit ulang, sistem menghitung ulang status kelengkapan<br><br>**A3**: Edit laporan<br>- 3a. Sopir memilih trip yang sudah diisi<br>- 3b. Sistem menampilkan form dengan data yang sudah ada<br>- 3c. Sopir mengubah data dan submit<br>- 3d. Sistem menyimpan perubahan |
| **Pascakondisi** | Laporan sopir tersimpan, status kelengkapan trip diperbarui               |

---

### UC-09: Isi Laporan ABK dan Pengeluaran

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-09: Isi Laporan ABK dan Pengeluaran                                    |
| **Aktor**       | ABK                                                                       |
| **KF Terkait**  | KF-09                                                                     |
| **Prakondisi**  | ABK sudah login, tertugaskan sebagai pencatat, dan pelayaran sudah ada   |
| **Alur Utama**  | 1. ABK membuka halaman `/abk`<br>2. Sistem menampilkan daftar pelayaran hari ini yang ditugaskan ke ABK sebagai pencatat<br>3. ABK memilih pelayaran dan memilih trip (berangkat atau pulang)<br>4. Sistem menampilkan form laporan: jumlah penumpang<br>5. ABK mengisi jumlah penumpang<br>6. ABK memilih "Tambah Pengeluaran"<br>7. Sistem menampilkan form pengeluaran (jenis: BBM/Lainnya, jumlah liter untuk BBM, jumlah uang, deskripsi, foto nota)<br>8. ABK mengisi data pengeluaran dan unggah foto nota<br>9. ABK submit pengeluaran<br>10. Sistem menyimpan pengeluaran dan menambahkannya ke daftar pengeluaran trip<br>11. ABK submit laporan trip<br>12. Sistem menyimpan laporan ABK, menghitung pendapatan otomatis, dan menghitung status kelengkapan trip<br>13. Sistem menampilkan konfirmasi "Laporan berhasil disimpan" |
| **Alur Alternatif** | **A1**: Trip sudah terverifikasi<br>- 4a. Sistem menampilkan "Trip sudah terverifikasi dan tidak dapat diubah"<br>- 4b. ABK hanya dapat melihat laporan<br><br>**A2**: Trip dikembalikan Owner<br>- 2a. Sistem menampilkan badge "Dikembalikan" pada trip<br>- 2b. ABK melihat catatan Owner di form<br>- 2c. ABK memperbaiki laporan sesuai catatan (misal: unggah ulang foto nota yang lebih jelas)<br>- 2d. ABK submit ulang<br><br>**A3**: Batalkan pengeluaran<br>- 10a. ABK memilih pengeluaran yang sudah ada<br>- 10b. ABK klik "Batalkan Pengeluaran"<br>- 10c. Sistem soft delete pengeluaran (tandai `voided_at`) dan catat audit log<br><br>**A4**: Edit laporan<br>- 3a. ABK memilih trip yang sudah diisi<br>- 3b. Sistem menampilkan form dengan data yang sudah ada<br>- 3c. ABK mengubah data dan submit<br>- 3d. Sistem menyimpan perubahan |
| **Pascakondisi** | Laporan ABK dan pengeluaran tersimpan, pendapatan dihitung otomatis, status kelengkapan trip diperbarui |

---

### UC-10: Verifikasi Trip

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-10: Verifikasi Trip                                                    |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-10                                                                     |
| **Prakondisi**  | Owner sudah login, trip memiliki laporan sopir dan ABK lengkap            |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/verifications`<br>2. Sistem menampilkan antrean trip yang siap diverifikasi (status kelengkapan: lengkap, status verifikasi: menunggu)<br>3. Owner memilih trip dari antrean<br>4. Sistem redirect ke detail pelayaran `/owner/voyages/[id]#trip-[tripId]` dan scroll ke trip yang dipilih<br>5. Owner memeriksa laporan sopir (jam berangkat, jam tiba, kendala)<br>6. Owner memeriksa laporan ABK (penumpang, pengeluaran, foto nota)<br>7. Owner klik "Verifikasi Trip"<br>8. Sistem mengunci data trip (ubah status verifikasi menjadi "terverifikasi", simpan waktu dan verifikator)<br>9. Sistem mencatat audit log<br>10. Sistem menampilkan toast "Berhasil terverifikasi: Trip berhasil diverifikasi dan data telah dikunci"<br>11. Owner melihat trip dengan badge "Terverifikasi" dan data tidak dapat diubah |
| **Alur Alternatif** | **A1**: Laporan belum lengkap<br>- 2a. Sistem tidak menampilkan trip di antrean verifikasi<br>- 2b. Owner melihat trip dengan status "Belum Lengkap" di detail pelayaran<br><br>**A2**: Trip sudah dibatalkan<br>- 2a. Sistem tidak menampilkan trip yang dibatalkan di antrean<br><br>**A3**: Verifikasi batch<br>- 3a. Owner memverifikasi beberapa trip sekaligus dari antrean<br>- 3b. Sistem mengunci semua trip yang dipilih |
| **Pascakondisi** | Trip terkunci, status verifikasi "terverifikasi", audit log tercatat, trip keluar dari antrean |

---

### UC-11: Kembalikan Laporan

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-11: Kembalikan Laporan                                                 |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-11                                                                     |
| **Prakondisi**  | Owner sudah login, trip memiliki laporan sopir dan ABK lengkap            |
| **Alur Utama**  | 1. Owner membuka detail pelayaran `/owner/voyages/[id]`<br>2. Owner memeriksa laporan trip dan menemukan kesalahan (misal: foto nota kurang jelas, jumlah penumpang tidak wajar)<br>3. Owner klik "Kembalikan dengan Catatan"<br>4. Sistem menampilkan form catatan pengembalian (wajib diisi, minimal 3 karakter)<br>5. Owner mengisi catatan (misal: "Foto nota BBM kurang jelas, mohon unggah ulang")<br>6. Owner submit pengembalian<br>7. Sistem mengubah status verifikasi menjadi "dikembalikan" dan menyimpan catatan<br>8. Sistem mencatat audit log<br>9. Sistem menampilkan toast "Trip dikembalikan untuk diperbaiki Sopir atau ABK"<br>10. Sopir/ABK melihat badge "Dikembalikan" dan catatan Owner di halaman mereka<br>11. Sopir/ABK memperbaiki laporan sesuai catatan<br>12. Setelah diperbaiki, sistem mengubah status verifikasi kembali menjadi "menunggu" dan memasukkan trip ke antrean verifikasi |
| **Alur Alternatif** | **A1**: Catatan kurang dari 3 karakter<br>- 7a. Sistem menampilkan "Catatan pengembalian minimal 3 karakter"<br>- 7b. Kembali ke langkah 5<br><br>**A2**: Trip sudah terverifikasi<br>- 3a. Owner klik "Buka Kembali" untuk membatalkan verifikasi<br>- 3b. Sistem mengubah status verifikasi menjadi "menunggu"<br>- 3c. Owner dapat mengembalikan trip seperti biasa |
| **Pascakondisi** | Status verifikasi "dikembalikan", catatan tersimpan, Sopir/ABK dapat memperbaiki laporan, audit log tercatat |

---

### UC-12: Batalkan Trip

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-12: Batalkan Trip                                                      |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-12                                                                     |
| **Prakondisi**  | Owner sudah login, trip belum terverifikasi                               |
| **Alur Utama**  | 1. Owner membuka detail pelayaran `/owner/voyages/[id]`<br>2. Owner mengetahui trip tidak beroperasi (misal: cuaca buruk, kapal rusak, tidak ada penumpang)<br>3. Owner klik "Batalkan Trip"<br>4. Sistem menampilkan form alasan pembatalan (wajib diisi, minimal 3 karakter)<br>5. Owner mengisi alasan (misal: "Cuaca buruk, gelombang tinggi")<br>6. Owner submit pembatalan<br>7. Sistem mengubah status verifikasi menjadi "dibatalkan", menyimpan alasan dan waktu pembatalan<br>8. Sistem mencatat audit log<br>9. Sistem mengeluarkan trip dari antrean verifikasi dan laporan harian<br>10. Sistem menampilkan toast "Trip dibatalkan"<br>11. Sopir/ABK melihat badge "Dibatalkan" dan tidak dapat mengubah laporan |
| **Alur Alternatif** | **A1**: Alasan kurang dari 3 karakter<br>- 7a. Sistem menampilkan "Alasan pembatalan minimal 3 karakter"<br>- 7b. Kembali ke langkah 5<br><br>**A2**: Trip sudah terverifikasi<br>- 3a. Sistem menampilkan "Trip sudah terverifikasi, buka kembali terlebih dahulu"<br>- 3b. Owner klik "Buka Kembali"<br>- 3c. Sistem mengubah status verifikasi menjadi "menunggu"<br>- 3d. Owner dapat membatalkan trip seperti biasa |
| **Pascakondisi** | Status verifikasi "dibatalkan", alasan tersimpan, trip keluar dari antrean dan laporan, audit log tercatat |

---

### UC-13: Kelola Perawatan Kapal

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-13: Kelola Perawatan Kapal                                             |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-13                                                                     |
| **Prakondisi**  | Owner sudah login, minimal ada satu kapal                                 |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/maintenance`<br>2. Sistem menampilkan daftar riwayat perawatan semua kapal<br>3. Owner memilih "Tambah Perawatan"<br>4. Sistem menampilkan form (pilih kapal, tanggal, jenis perawatan, biaya, deskripsi, link ke trip jika ada)<br>5. Owner mengisi data perawatan<br>6. Owner submit<br>7. Sistem menyimpan catatan perawatan<br>8. Sistem menampilkan daftar perawatan yang diperbarui |
| **Alur Alternatif** | **A1**: Perawatan terkait trip<br>- 4a. Owner memilih trip dari dropdown (trip yang memiliki catatan kendala)<br>- 4b. Sistem otomatis mengisi kapal dan tanggal sesuai trip<br>- 4c. Owner melanjutkan pengisian jenis perawatan dan biaya<br><br>**A2**: Edit perawatan<br>- 3a. Owner memilih perawatan dari daftar<br>- 3b. Sistem menampilkan form edit<br>- 3c. Owner mengubah data dan submit<br>- 3d. Sistem menyimpan perubahan<br><br>**A3**: Filter riwayat perawatan<br>- 2a. Owner memilih kapal dari filter<br>- 2b. Sistem menampilkan riwayat perawatan untuk kapal yang dipilih<br>- 2c. Owner melihat total biaya perawatan kapal tersebut |
| **Pascakondisi** | Riwayat perawatan tersimpan, biaya perawatan kumulatif terhitung          |

---

### UC-14: Lihat Dashboard

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-14: Lihat Dashboard                                                    |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-14                                                                     |
| **Prakondisi**  | Owner sudah login, ada data trip terverifikasi (minimal satu)             |
| **Alur Utama**  | 1. Owner membuka halaman `/owner`<br>2. Sistem mengambil data 30 hari terakhir (trip terverifikasi)<br>3. Sistem menghitung KPI: total penumpang, pendapatan, biaya, laba<br>4. Sistem menghitung tren: rata-rata harian, perbandingan dengan periode sebelumnya<br>5. Sistem menghitung komposisi biaya: BBM, lainnya, perawatan<br>6. Sistem menghitung performa kapal: jumlah trip, penumpang rata-rata, pendapatan per kapal<br>7. Sistem menampilkan dashboard dengan: kartu KPI, grafik tren penumpang, grafik komposisi biaya, tabel performa kapal<br>8. Owner melihat dashboard dan menganalisis performa operasional |
| **Alur Alternatif** | **A1**: Belum ada data<br>- 3a. Sistem menampilkan placeholder "Belum ada data terverifikasi untuk 30 hari terakhir"<br>- 3b. Owner melihat pesan instruksi untuk memverifikasi trip<br><br>**A2**: Lihat detail grafik<br>- 7a. Owner hover pada titik grafik<br>- 7b. Sistem menampilkan tooltip dengan nilai detail |
| **Pascakondisi** | Owner memahami performa operasional 30 hari terakhir                      |

---

### UC-15: Lihat Laporan Terverifikasi

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-15: Lihat Laporan Terverifikasi                                        |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-15                                                                     |
| **Prakondisi**  | Owner sudah login, ada trip terverifikasi                                 |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/reports`<br>2. Sistem menampilkan daftar trip terverifikasi dengan ringkasan per hari (tanggal, total penumpang, pendapatan, biaya, laba)<br>3. Owner melihat ringkasan harian<br>4. Owner memilih salah satu hari<br>5. Sistem menampilkan detail trip untuk hari tersebut (rute, kapal, sopir, penumpang, pendapatan, biaya BBM, biaya lainnya)<br>6. Owner menganalisis data laporan |
| **Alur Alternatif** | **A1**: Filter tanggal<br>- 2a. Owner memilih rentang tanggal (dari - sampai)<br>- 2b. Sistem menampilkan laporan sesuai rentang yang dipilih<br><br>**A2**: Filter kapal<br>- 2a. Owner memilih kapal dari dropdown<br>- 2b. Sistem menampilkan laporan hanya untuk kapal yang dipilih<br><br>**A3**: Belum ada data terverifikasi<br>- 2a. Sistem menampilkan "Belum ada trip terverifikasi"<br>- 2b. Owner melihat link ke halaman verifikasi |
| **Pascakondisi** | Owner melihat laporan terverifikasi sesuai filter                         |

---

### UC-16: Lihat Prediksi

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-16: Lihat Prediksi                                                     |
| **Aktor**       | Owner                                                                     |
| **KF Terkait**  | KF-16                                                                     |
| **Prakondisi**  | Owner sudah login, sistem sudah menjalankan prediksi otomatis             |
| **Alur Utama**  | 1. Owner membuka halaman `/owner/predictions`<br>2. Sistem menampilkan prediksi penumpang dan BBM untuk 7 hari ke depan per jadwal (rute, arah, jam berangkat)<br>3. Sistem menampilkan metrik akurasi model: MAE (Mean Absolute Error) dan MAPE (Mean Absolute Percentage Error) untuk 30 hari terakhir<br>4. Owner melihat prediksi dan merencanakan stok BBM serta kapasitas kapal<br>5. Owner melihat metrik akurasi untuk menilai keandalan prediksi |
| **Alur Alternatif** | **A1**: Data historis kurang dari 30 hari<br>- 2a. Sistem menampilkan pesan "Prediksi memerlukan minimal 30 hari data historis"<br>- 2b. Sistem menampilkan placeholder atau prediksi sederhana<br><br>**A2**: Lihat detail jadwal<br>- 2a. Owner klik pada salah satu jadwal<br>- 2b. Sistem menampilkan grafik tren historis dan prediksi untuk jadwal tersebut |
| **Pascakondisi** | Owner mengetahui prediksi penumpang dan BBM untuk perencanaan stok        |

---

### UC-17: Catat Audit Log

| Field           | Deskripsi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| **Kode & Nama** | UC-17: Catat Audit Log                                                    |
| **Aktor**       | Sistem                                                                    |
| **KF Terkait**  | KF-17                                                                     |
| **Prakondisi**  | Pengguna melakukan aksi kritis (create, update, delete, verify, cancel)   |
| **Alur Utama**  | 1. Pengguna melakukan aksi (misal: Owner memverifikasi trip, Owner menugaskan kru, ABK menambah pengeluaran)<br>2. Sistem menangkap aksi beserta konteks (user_id, action, entity, entity_id, metadata)<br>3. Sistem menyimpan log ke tabel `audit_logs` dengan timestamp<br>4. Sistem melanjutkan proses yang diminta pengguna |
| **Alur Alternatif** | **A1**: Aksi gagal<br>- 2a. Sistem tetap mencatat log dengan status "FAILED" di metadata<br><br>**A2**: Lihat audit log (future)<br>- Owner dapat melihat audit log melalui halaman khusus `/owner/audit` (belum diimplementasikan) |
| **Pascakondisi** | Aksi kritis tercatat di database dengan timestamp dan aktor yang jelas    |

---

## 8.2.3 Activity Diagram

Activity diagram untuk alur utama aplikasi: **Verifikasi Trip oleh Owner** (alur terpenting yang melibatkan Owner, Sopir, ABK, dan Sistem).

```mermaid
flowchart TD
    Start([Mulai: Sopir dan ABK sudah mengisi laporan])
    
    subgraph "Lane: Sistem"
        S1[Hitung status kelengkapan trip]
        S2[Masukkan trip ke antrean verifikasi]
        S8[Kunci data trip]
        S9[Hitung pendapatan dan pengeluaran]
        S10[Catat audit log]
        S11[Ubah status ke dikembalikan]
        S12[Catat audit log pengembalian]
    end
    
    subgraph "Lane: Owner"
        O1[Buka halaman antrean verifikasi]
        O2[Pilih trip dari antrean]
        O3[Periksa laporan sopir dan ABK]
        O4{Laporan sudah benar?}
        O5[Klik Verifikasi Trip]
        O6[Klik Kembalikan dengan Catatan]
        O7[Isi catatan pengembalian]
    end
    
    subgraph "Lane: Sopir / ABK"
        W1[Lihat badge Dikembalikan]
        W2[Baca catatan Owner]
        W3[Perbaiki laporan sesuai catatan]
        W4[Submit laporan yang sudah diperbaiki]
    end
    
    Start --> S1
    S1 --> S2
    S2 --> O1
    O1 --> O2
    O2 --> O3
    O3 --> O4
    
    O4 -->|Ya| O5
    O5 --> S8
    S8 --> S9
    S9 --> S10
    S10 --> End1([Selesai: Trip terverifikasi dan terkunci])
    
    O4 -->|Tidak| O6
    O6 --> O7
    O7 --> S11
    S11 --> S12
    S12 --> W1
    W1 --> W2
    W2 --> W3
    W3 --> W4
    W4 --> S1
```

---

## 8.2.4 Sequence Diagram

Sequence diagram untuk alur terpenting: **Verifikasi Trip oleh Owner**.

```mermaid
sequenceDiagram
    actor Owner
    participant Browser
    participant Server
    participant Database
    participant AuditLog
    
    Note over Owner,AuditLog: Prasyarat: Trip sudah lengkap (laporan sopir dan ABK terisi)
    
    Owner->>Browser: Buka /owner/verifications
    Browser->>Server: GET /owner/verifications
    Server->>Database: SELECT trips WHERE completeness='lengkap' AND verification='menunggu'
    Database-->>Server: List trip siap verifikasi
    Server-->>Browser: Render antrean verifikasi
    Browser-->>Owner: Tampilkan daftar trip
    
    Owner->>Browser: Klik trip dari antrean
    Browser->>Server: Navigate ke /owner/voyages/[id]#trip-[tripId]
    Server->>Database: SELECT voyage, trips, expenses, revenues WHERE id=[id]
    Database-->>Server: Data pelayaran lengkap
    Server-->>Browser: Render detail pelayaran
    Browser-->>Owner: Tampilkan detail trip dengan data laporan
    
    Owner->>Browser: Periksa laporan sopir dan ABK
    Owner->>Browser: Klik "Verifikasi Trip"
    Browser->>Server: POST /api/verify-trip {tripId}
    
    Server->>Database: BEGIN TRANSACTION
    Server->>Database: UPDATE trips SET verification_status='terverifikasi', verified_by=[ownerId], verified_at=NOW()
    Database-->>Server: OK
    
    Server->>AuditLog: INSERT audit_log (user_id, action='VERIFY_TRIP', entity='trip', entity_id=[tripId])
    AuditLog-->>Server: OK
    
    Server->>Database: COMMIT TRANSACTION
    Database-->>Server: OK
    
    Server-->>Browser: Redirect ke /owner/voyages/[id]?trip=[tripId]&saved=verified
    Browser-->>Owner: Tampilkan toast "Berhasil terverifikasi"
    
    Note over Owner,AuditLog: Pascakondisi: Trip terkunci, tidak dapat diubah, keluar dari antrean
```

---

## 8.2.5 Konsistensi Pemodelan

| Aspek             | BPMN To-Be                          | UML                                  | ERD                                  | Konsisten? |
|-------------------|-------------------------------------|--------------------------------------|--------------------------------------|------------|
| **Aktor**         | Lane: Owner, Sopir, ABK, Sistem     | Actor: Owner, Sopir, ABK, Sistem     | Entitas User (role: owner/sopir/abk) | ✓          |
| **Proses Utama**  | T-01 s/d T-22, S-01 s/d S-19        | UC-01 s/d UC-17                      | —                                    | ✓          |
| **Data Utama**    | Pelayaran, Trip, Pengeluaran        | Objek: Voyage, Trip, Expense         | Entitas: Voyage, Trip, Expense       | ✓          |
| **Verifikasi**    | T-05, T-06 (Owner), S-03 (Sistem)   | UC-10, UC-11                         | Trip.verification_status             | ✓          |
| **Audit**         | S-07 (Sistem catat audit)           | UC-17                                | Entitas: AuditLog                    | ✓          |
| **Prediksi**      | S-06 (Sistem prediksi otomatis)     | UC-16                                | Entitas: Prediction                  | ✓          |

---

**Generated**: 2026-12-18  
**Source**: BPMN To-Be, KF-01 s/d KF-17, Prisma Schema  
**Sistem**: Speedboat Internal - Sriwijaya Makarti Jaya
