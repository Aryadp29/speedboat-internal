# Serah Terima

Dokumen ini merangkum cakupan yang diserahkan, checklist penerimaan, data awal,
dan batasan yang perlu diketahui pengelola berikutnya.

## 1. Status

Seluruh fase 0–10 sudah selesai. Panduan operasional ada di
[`OPERATIONS.md`](OPERATIONS.md), sedangkan keputusan teknis ada di
[`DECISIONS.md`](DECISIONS.md).

Cakupan yang diserahkan:

- Login dan pembatasan akses tiga role: Owner, Sopir, dan ABK.
- Master data akun, kapal, rute, dan jadwal.
- Pembuatan dua pelayaran harian otomatis tanpa cron.
- Penugasan kapal, sopir, 2–3 ABK, dan satu pencatat.
- Laporan sopir (jam dan kendala) serta laporan ABK (penumpang, BBM,
  pengeluaran, foto nota).
- Verifikasi Owner, pengembalian laporan, pembatalan trip, dan penguncian data.
- Riwayat perawatan kapal dan biayanya.
- Dasbor ABK dan Sopir dengan ringkasan per leg Berangkat/Pulang, status isian,
  total biaya, dan catatan pengembalian.
- Dasbor Owner, laporan terverifikasi, dan prediksi tujuh hari.

Di luar cakupan: pemesanan penumpang, e-tiket, pembayaran penumpang, akun
penumpang, aplikasi mobile native, dan integrasi pembayaran.

## 2. Checklist penerimaan

Jalankan di lingkungan uji dengan data dummy, lalu ulangi dengan data nyata
secara terbatas sebelum go-live.

### Owner

- [ ] Login sebagai Owner dan melihat dasbor 30 hari terakhir.
- [ ] Menambah/mengubah akun, kapal, rute, dan jadwal.
- [ ] Menugaskan kapal, sopir, ABK, dan satu pencatat pada pelayaran.
- [ ] Melihat antrean verifikasi dan memverifikasi trip lengkap.
- [ ] Melihat laporan yang baru diisi ABK meskipun laporan Sopir belum lengkap.
      Tombol verifikasi belum tersedia sampai kedua laporan lengkap.
- [ ] Mengembalikan trip dengan catatan, lalu melihatnya masuk kembali ke
      antrean setelah diperbaiki.
- [ ] Membatalkan trip yang tidak beroperasi dengan alasan wajib, lalu
      memastikan trip hilang dari antrean verifikasi.
- [ ] Membuka foto nota dari detail pelayaran.
- [ ] Menambah catatan perawatan dan melihatnya di laporan.
- [ ] Membuka laporan dengan filter tanggal dan kapal.
- [ ] Membuka prediksi tujuh hari dan membaca metode serta evaluasinya.

### Sopir

- [ ] Hanya melihat pelayaran yang ditugaskan.
- [ ] Mengisi jam berangkat, jam tiba, dan kendala.
- [ ] Tidak dapat mengubah laporan yang sudah terverifikasi atau dibatalkan.
- [ ] Melihat catatan pengembalian dan memperbaiki laporan.
- [ ] Melihat alasan pembatalan dan tidak menemukan form input pada trip yang
      dibatalkan.

### ABK

- [ ] Hanya melihat pelayaran yang ditugaskan.
- [ ] Melihat ringkasan dua leg dan status isian di dasbor.
- [ ] ABK pencatat dapat mengisi penumpang, BBM, pengeluaran, dan foto nota.
- [ ] ABK bukan pencatat hanya dapat melihat data.
- [ ] Status kelengkapan berubah `belum` → `sebagian` → `lengkap`.
- [ ] Melihat alasan pembatalan dan tidak dapat mengubah trip yang dibatalkan.

### Lintas role dan keamanan

- [ ] Pengguna tanpa sesi diarahkan ke login.
- [ ] Sopir/ABK tidak dapat membuka halaman Owner meski mengetik URL.
- [ ] Akun nonaktif langsung kehilangan akses.
- [ ] Foto nota tidak dapat dibuka pengguna di luar pelayaran terkait.
- [ ] `GET /api/health` mengembalikan 200 dan status `ok`.
- [ ] Header keamanan dan CSP terkirim pada halaman.

## 3. Akun dan kredensial

Seed development membuat akun contoh:

| Role  | Username          | Password contoh |
| ----- | ----------------- | --------------- |
| Owner | `owner1`,`owner2` | `owner123`      |
| Sopir | `sopir1`,`sopir2` | `sopir123`      |
| ABK   | `abk1`–`abk4`     | `abk123`        |

**Wajib diganti sebelum dipakai.** Buat akun nyata lewat menu Pengguna,
nonaktifkan akun contoh, dan jangan menyerahkan password lewat dokumen ini.
Simpan kredensial produksi di pengelola kata sandi.

Sebelum go-live:

- [ ] Ganti password seluruh akun contoh atau nonaktifkan akunnya.
- [ ] Isi nama kapal, kapasitas, tarif, dan masa berlaku dokumen yang nyata.
- [ ] Sesuaikan jadwal keberangkatan dan kepulangan.
- [ ] Hapus data dummy: `npm run db:clean:dummy`.
- [ ] Pastikan `AUTH_SECRET` produksi berbeda dari development.
- [ ] Tentukan lokasi backup dan penanggung jawabnya.

## 4. Batasan yang diketahui

- Rate limit login disimpan di memori proses; aplikasi diasumsikan satu
  instance. Untuk beberapa instance, pindahkan penghitung ke penyimpanan
  bersama.
- Foto nota disimpan di disk lokal `UPLOAD_DIR`. Backup database saja tidak
  cukup; folder ini harus dicadangkan dan dipulihkan bersamaan.
- Prediksi dibuat saat halaman `/owner/predictions` dibuka, tanpa cron. Bila
  halaman tidak dibuka pada hari sebelumnya, tidak ada prediksi tersimpan untuk
  tanggal tersebut dan evaluasi aktual tidak tersedia.
- Prediksi memakai rata-rata tertimbang, bukan machine learning, dan belum
  memperhitungkan hari libur, cuaca, atau lonjakan khusus.
- Dasbor pekerja hanya menampilkan tugas hari ini; riwayat belum tersedia.
- Data terverifikasi dikunci. Koreksi dilakukan lewat pengembalian oleh Owner
  agar jejak audit tetap ada.
- Pembatalan trip bersifat final pada versi ini; belum ada tindakan pemulihan.
  Trip yang salah dibatalkan harus ditangani secara administratif di database
  oleh pengelola, dengan pertimbangan jejak audit.
- Perawatan masuk total biaya dan laba per kapal, tetapi tidak dialokasikan ke
  baris pelayaran agar tidak terhitung ganda.
- Belum ada ekspor CSV/Excel, notifikasi otomatis, atau integrasi WhatsApp.
- Tidak ada penghapusan permanen data operasional. Data dummy dihapus lewat
  `npm run db:clean:dummy`; data nyata hanya dinonaktifkan atau dikoreksi.
- `npm audit` masih melaporkan temuan dev-only pada rantai CLI Prisma 6
  (D-016). Upgrade ke Prisma 7 ditunda karena perubahan mayor; tinjau ulang saat
  akan upgrade.
- Aplikasi tidak menyediakan antrean email; reset password dilakukan Owner
  secara manual.

## 5. Yang perlu diserahkan ke pengelola

- [ ] Akses server/aplikasi dan database produksi.
- [ ] Domain, sertifikat TLS, dan konfigurasi reverse proxy.
- [ ] Lokasi backup database dan folder foto nota, termasuk jadwal dan retensi.
- [ ] `AUTH_SECRET` produksi melalui pengelola kata sandi.
- [ ] Akses repositori kode dan pipeline build.
- [ ] Kontak penanggung jawab operasional dan teknis.
- [ ] Jadwal pelatihan singkat untuk Owner, Sopir, dan ABK.

## 6. Tanda tangan

| Peran                | Nama | Tanggal | Tanda tangan |
| -------------------- | ---- | ------- | ------------ |
| Penyerah             |      |         |              |
| Penerima operasional |      |         |              |
| Penerima teknis      |      |         |              |
