# Fitur

Setiap fitur menempati satu folder dan memiliki batas yang jelas:

```
src/features/<nama-fitur>/
├── components/      # komponen UI khusus fitur
├── schemas.ts       # skema Zod untuk input dan form
├── service.ts       # logika bisnis yang bisa diuji
└── queries.ts       # akses data (server-only)
```

Rencana folder fitur:

- `auth`
- `users`
- `master-data`
- `voyages`
- `trips`
- `expenses`
- `verification`
- `maintenance`
- `reports`
- `predictions`

Aturan:

- Logika bisnis tidak ditulis di komponen UI.
- Pemeriksaan role dan kepemilikan dilakukan di server.
- Komponen UI tidak mengimpor Prisma secara langsung.
