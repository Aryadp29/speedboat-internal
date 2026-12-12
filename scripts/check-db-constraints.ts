/**
 * Memeriksa A-04 dan A-06 langsung pada database PostgreSQL.
 *
 * A-04: kolom audit_logs.metadata dapat diisi dan dibaca kembali.
 * A-06: seluruh CHECK constraint menolak nilai yang tidak masuk akal.
 *
 * Semua data uji dibuat di dalam satu transaksi lalu di-rollback, sehingga
 * script ini tidak meninggalkan data di database.
 *
 * Jalankan dengan database lokal aktif:
 *   npx tsx scripts/check-db-constraints.ts
 */

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const EXPECTED_CONSTRAINTS = [
  'expenses_amount_non_negative',
  'expenses_liters_positive',
  'revenues_amount_non_negative',
  'maintenance_records_cost_non_negative',
  'vessels_capacity_positive',
  'routes_fare_non_negative',
  'trips_passenger_count_non_negative',
  'schedules_voyage_number_positive',
  'voyages_voyage_number_positive',
  'predictions_passengers_non_negative',
  'predictions_fuel_non_negative',
];

const USER_ID = 'a06-check-user';
const VESSEL_ID = 'a06-check-vessel';
const ROUTE_ID = 'a06-check-route';
const SCHEDULE_ID = 'a06-check-schedule';
const VOYAGE_ID = 'a06-check-voyage';
const TRIP_ID = 'a06-check-trip';

const violations = [
  {
    label: 'expenses.amount negatif',
    sql: `INSERT INTO "expenses" ("id", "trip_id", "type", "amount", "created_by", "created_at", "updated_at")
          VALUES ('a06-check-expense-amount', '${TRIP_ID}', 'lainnya', -1, '${USER_ID}', now(), now())`,
  },
  {
    label: 'expenses.liters nol',
    sql: `INSERT INTO "expenses" ("id", "trip_id", "type", "liters", "amount", "created_by", "created_at", "updated_at")
          VALUES ('a06-check-expense-liters', '${TRIP_ID}', 'bbm', 0, 100000, '${USER_ID}', now(), now())`,
  },
  {
    label: 'revenues.amount negatif',
    sql: `INSERT INTO "revenues" ("id", "trip_id", "amount", "created_at", "updated_at")
          VALUES ('a06-check-revenue', '${TRIP_ID}', -1, now(), now())`,
  },
  {
    label: 'maintenance_records.cost negatif',
    sql: `INSERT INTO "maintenance_records" ("id", "vessel_id", "date", "service_type", "cost", "created_at", "updated_at")
          VALUES ('a06-check-maintenance', '${VESSEL_ID}', CURRENT_DATE, 'Uji', -1, now(), now())`,
  },
  {
    label: 'vessels.capacity nol',
    sql: `INSERT INTO "vessels" ("id", "name", "capacity", "status", "document_expiry_date", "created_at", "updated_at")
          VALUES ('a06-check-vessel-capacity', 'Kapal Uji A06', 0, 'aktif', CURRENT_DATE, now(), now())`,
  },
  {
    label: 'routes.fare negatif',
    sql: `INSERT INTO "routes" ("id", "origin", "destination", "fare", "created_at", "updated_at")
          VALUES ('a06-check-route-fare', 'Asal Uji', 'Tujuan Uji', -1, now(), now())`,
  },
  {
    label: 'trips.passenger_count negatif',
    sql: `INSERT INTO "trips" ("id", "voyage_id", "schedule_id", "date", "passenger_count", "created_at", "updated_at")
          VALUES ('a06-check-trip-passenger', '${VOYAGE_ID}', '${SCHEDULE_ID}', CURRENT_DATE, -1, now(), now())`,
  },
  {
    label: 'schedules.voyage_number nol',
    sql: `INSERT INTO "schedules" ("id", "route_id", "departure_time", "voyage_number", "direction", "created_at", "updated_at")
          VALUES ('a06-check-schedule-number', '${ROUTE_ID}', '08:00', 0, 'berangkat', now(), now())`,
  },
  {
    label: 'voyages.voyage_number nol',
    sql: `INSERT INTO "voyages" ("id", "date", "voyage_number", "created_at", "updated_at")
          VALUES ('a06-check-voyage-number', CURRENT_DATE, 0, now(), now())`,
  },
  {
    label: 'predictions.predicted_passengers negatif',
    sql: `INSERT INTO "predictions" ("id", "target_date", "schedule_id", "predicted_passengers", "predicted_fuel_liters", "method", "created_at", "updated_at")
          VALUES ('a06-check-prediction-passenger', CURRENT_DATE, '${SCHEDULE_ID}', -1, 10, 'uji', now(), now())`,
  },
  {
    label: 'predictions.predicted_fuel_liters negatif',
    sql: `INSERT INTO "predictions" ("id", "target_date", "schedule_id", "predicted_passengers", "predicted_fuel_liters", "method", "created_at", "updated_at")
          VALUES ('a06-check-prediction-fuel', CURRENT_DATE, '${SCHEDULE_ID}', 10, -0.01, 'uji', now(), now())`,
  },
];

async function seedParents(tx: PrismaClient): Promise<void> {
  await tx.$executeRawUnsafe(
    `INSERT INTO "users" ("id", "name", "username", "password_hash", "role", "created_at", "updated_at")
     VALUES ('${USER_ID}', 'Uji A06', 'uji-a06', 'x', 'owner', now(), now())`,
  );
  await tx.$executeRawUnsafe(
    `INSERT INTO "vessels" ("id", "name", "capacity", "status", "document_expiry_date", "created_at", "updated_at")
     VALUES ('${VESSEL_ID}', 'Kapal Uji A06 Induk', 10, 'aktif', CURRENT_DATE, now(), now())`,
  );
  await tx.$executeRawUnsafe(
    `INSERT INTO "routes" ("id", "origin", "destination", "fare", "created_at", "updated_at")
     VALUES ('${ROUTE_ID}', 'Asal Induk A06', 'Tujuan Induk A06', 10000, now(), now())`,
  );
  await tx.$executeRawUnsafe(
    `INSERT INTO "schedules" ("id", "route_id", "departure_time", "voyage_number", "direction", "created_at", "updated_at")
     VALUES ('${SCHEDULE_ID}', '${ROUTE_ID}', '08:00', 1, 'berangkat', now(), now())`,
  );
  await tx.$executeRawUnsafe(
    `INSERT INTO "voyages" ("id", "date", "voyage_number", "created_at", "updated_at")
     VALUES ('${VOYAGE_ID}', DATE '1990-01-01', 1, now(), now())`,
  );
  await tx.$executeRawUnsafe(
    `INSERT INTO "trips" ("id", "voyage_id", "schedule_id", "date", "created_at", "updated_at")
     VALUES ('${TRIP_ID}', '${VOYAGE_ID}', '${SCHEDULE_ID}', CURRENT_DATE, now(), now())`,
  );
}

async function main(): Promise<void> {
  const constraints = await prisma.$queryRaw<Array<{ conname: string }>>`
    SELECT conname
    FROM pg_constraint
    WHERE contype = 'c'
    ORDER BY conname
  `;
  const found = new Set(constraints.map((row) => row.conname));
  const missing = EXPECTED_CONSTRAINTS.filter((name) => !found.has(name));

  if (missing.length > 0) {
    throw new Error(`CHECK constraint tidak ditemukan: ${missing.join(', ')}`);
  }
  console.log(`OK  ${EXPECTED_CONSTRAINTS.length} CHECK constraint ditemukan.`);

  let rolledBack = false;

  try {
    await prisma.$transaction(async (tx) => {
      await seedParents(tx as PrismaClient);

      await tx.$executeRawUnsafe('SAVEPOINT a04_metadata');
      await tx.$executeRawUnsafe(
        `INSERT INTO "audit_logs" ("id", "user_id", "action", "entity", "entity_id", "metadata", "timestamp", "created_at", "updated_at")
         VALUES ('a06-check-audit', '${USER_ID}', 'check.metadata', 'trip', '${TRIP_ID}', '{"reason":"uji A-04"}'::jsonb, now(), now(), now())`,
      );
      const auditRows = await tx.$queryRaw<Array<{ metadata: unknown }>>`
        SELECT "metadata" FROM "audit_logs" WHERE "id" = 'a06-check-audit'
      `;
      if (JSON.stringify(auditRows[0]?.metadata) !== JSON.stringify({ reason: 'uji A-04' })) {
        throw new Error('A-04 metadata tidak terbaca kembali dengan benar.');
      }
      console.log('OK  A-04 audit_logs.metadata dapat ditulis dan dibaca.');
      await tx.$executeRawUnsafe('ROLLBACK TO SAVEPOINT a04_metadata');

      for (const violation of violations) {
        await tx.$executeRawUnsafe('SAVEPOINT a06_violation');
        let rejected = false;

        try {
          await tx.$executeRawUnsafe(violation.sql);
        } catch {
          rejected = true;
        }

        await tx.$executeRawUnsafe('ROLLBACK TO SAVEPOINT a06_violation');

        if (!rejected) {
          throw new Error(`Constraint gagal menolak: ${violation.label}`);
        }

        console.log(`OK  ditolak: ${violation.label}`);
      }

      throw new Error('__ROLLBACK_UJI__');
    });
  } catch (error) {
    if (error instanceof Error && error.message === '__ROLLBACK_UJI__') {
      rolledBack = true;
    } else {
      throw error;
    }
  }

  if (!rolledBack) {
    throw new Error('Transaksi uji tidak berhasil di-rollback.');
  }

  console.log('Selesai. Semua data uji sudah di-rollback.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
