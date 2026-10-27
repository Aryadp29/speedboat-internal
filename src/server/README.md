# Server

Kode khusus server yang dipakai lintas fitur:

- koneksi database Prisma;
- session dan pemeriksaan role;
- audit log;
- header keamanan dan Content Security Policy (`security/csp.ts`);
- penyimpanan berkas;
- helper tanggal dan zona waktu.

Folder ini tidak boleh diimpor oleh komponen client.
