# Fitur

Setiap fitur menempati satu folder dan memiliki batas yang jelas:

```
src/features/<nama-fitur>/
├── components/      # komponen UI khusus fitur
├── schemas.ts       # skema Zod untuk input dan form
├── service.ts       # logika bisnis yang bisa diuji
└── queries.ts       # akses data (server-only)
```

Folder fitur saat ini:

- `auth`
- `users`
- `master-data`
- `voyages` — termasuk pelayaran harian, trip, penugasan, dan laporan sopir
- `expenses` — penumpang, BBM, pengeluaran, foto nota, dan penyajian nota
- `revenue` — perhitungan pendapatan yang diisolasi
- `verification` — antrean, aturan, dan aksi verifikasi Owner

Rencana folder berikutnya:

- `maintenance`
- `reports`
- `predictions`

Aturan:

- Logika bisnis tidak ditulis di komponen UI.
- Pemeriksaan role dan kepemilikan dilakukan di server.
- Komponen UI tidak mengimpor Prisma secara langsung.
