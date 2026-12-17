import 'dotenv/config';

import { CompletenessStatus, PrismaClient, VerificationStatus, type Prisma } from '@prisma/client';

import {
  addDays,
  combineWibDateAndTime,
  getDateOnlyWeekday,
  getWibDateOnly,
} from '../src/lib/date';
import { MASTER_IDS } from './seed-data';
import { deleteDummyData, ensureDummyReceiptFile } from './seed-helpers';
import {
  createRandom,
  getFuelAmount,
  getFuelLiters,
  getPassengerCount,
  randomInt,
  roundTo,
} from './seed-planning';

const prisma = new PrismaClient();

const issues = [
  {
    note: 'Mesin kanan bergetar saat kecepatan tinggi.',
    serviceType: 'Servis mesin',
    maintenanceCost: 850_000,
  },
  {
    note: 'Kipas pendingin mesin perlu dibersihkan.',
    serviceType: 'Perawatan mesin',
    maintenanceCost: 450_000,
  },
  {
    note: 'Tali tambat aus dan diganti.',
    serviceType: 'Ganti tali tambat',
    maintenanceCost: 250_000,
  },
  {
    note: 'Gelombang tinggi, perjalanan lebih lambat.',
    serviceType: null,
    maintenanceCost: null,
  },
  {
    note: 'Hujan deras saat berangkat, peluit kabut digunakan.',
    serviceType: null,
    maintenanceCost: null,
  },
];

const otherExpenses = [
  'Biaya pelabuhan',
  'Konsumsi kru',
  'Parkir dan kebersihan',
  'Pembelian perlengkapan darurat',
];

function getSeedFor(date: Date, voyageNumber: number, direction: 'berangkat' | 'pulang') {
  const directionOffset = direction === 'berangkat' ? 0 : 500;

  return (
    date.getUTCFullYear() * 10_000 +
    (date.getUTCMonth() + 1) * 100 +
    date.getUTCDate() +
    voyageNumber * 1_000 +
    directionOffset
  );
}

function getRequiredUser(usersById: Map<string, { id: string; name: string }>, id: string) {
  const user = usersById.get(id);

  if (!user) {
    throw new Error(`User master ${id} tidak ditemukan. Jalankan npm run db:seed terlebih dahulu.`);
  }

  return user;
}

async function main() {
  const previous = await deleteDummyData(prisma);
  const receiptPhotoPath = await ensureDummyReceiptFile(prisma);

  if (previous.voyages > 0) {
    console.log(`Data dummy lama dihapus: ${previous.voyages} pelayaran.`);
  }

  const [users, vessels, schedules, routes] = await Promise.all([
    prisma.user.findMany({
      where: {
        id: {
          in: Object.values(MASTER_IDS.users),
        },
      },
    }),
    prisma.vessel.findMany({
      where: { status: 'aktif' },
      orderBy: { name: 'asc' },
    }),
    prisma.schedule.findMany(),
    prisma.route.findMany(),
  ]);

  if (vessels.length === 0) {
    throw new Error('Tidak ada kapal aktif. Jalankan npm run db:seed terlebih dahulu.');
  }

  if (schedules.length < 4) {
    throw new Error('Jadwal master belum lengkap. Jalankan npm run db:seed terlebih dahulu.');
  }

  const usersById = new Map(users.map((user) => [user.id, user]));
  const routesById = new Map(routes.map((route) => [route.id, route]));
  const schedulesByKey = new Map(
    schedules.map((schedule) => [`${schedule.voyageNumber}:${schedule.direction}`, schedule]),
  );

  const sopir1 = getRequiredUser(usersById, MASTER_IDS.users.sopir1);
  const sopir2 = getRequiredUser(usersById, MASTER_IDS.users.sopir2);
  const owner = getRequiredUser(usersById, MASTER_IDS.users.owner1);
  const abk1 = getRequiredUser(usersById, MASTER_IDS.users.abk1);
  const abk2 = getRequiredUser(usersById, MASTER_IDS.users.abk2);
  const abk3 = getRequiredUser(usersById, MASTER_IDS.users.abk3);
  const abk4 = getRequiredUser(usersById, MASTER_IDS.users.abk4);

  const endDate = addDays(getWibDateOnly(), -1);
  const startDate = addDays(endDate, -55);
  const maintenanceRecords: Prisma.MaintenanceRecordCreateManyInput[] = [];
  const crewForVoyage1 = [abk1, abk2];
  const crewForVoyage2 = [abk3, abk4];

  for (let dayOffset = 0; dayOffset < 56; dayOffset += 1) {
    const date = addDays(startDate, dayOffset);
    const weekday = getDateOnlyWeekday(date);
    const isLastDay = dayOffset === 55;

    for (const voyageNumber of [1, 2] as const) {
      const vessel = vessels[(dayOffset + voyageNumber - 1) % vessels.length];
      const driver = voyageNumber === 1 ? sopir1 : sopir2;
      const crew = voyageNumber === 1 ? crewForVoyage1 : crewForVoyage2;
      const recorderPool = voyageNumber === 1 ? [abk1, abk2] : [abk3, abk4];
      const recorder = recorderPool[dayOffset % 2];

      const voyage = await prisma.voyage.create({
        data: {
          date,
          voyageNumber,
          vesselId: vessel.id,
          driverId: driver.id,
          isDummy: true,
        },
      });

      await prisma.voyageCrew.createMany({
        data: crew.map((member) => ({
          voyageId: voyage.id,
          userId: member.id,
          isRecorder: member.id === recorder.id,
          isDummy: true,
        })),
      });

      for (const direction of ['berangkat', 'pulang'] as const) {
        const schedule = schedulesByKey.get(`${voyageNumber}:${direction}`);

        if (!schedule) {
          throw new Error(`Jadwal voyage ${voyageNumber} ${direction} tidak ditemukan.`);
        }

        const route = routesById.get(schedule.routeId);

        if (!route || route.fare === null) {
          throw new Error(`Tarif rute ${schedule.routeId} belum diisi.`);
        }

        const random = createRandom(getSeedFor(date, voyageNumber, direction));
        const variation = randomInt(random, -3, 3);
        const passengerCount = getPassengerCount({
          weekday,
          voyageNumber,
          direction,
          capacity: vessel.capacity,
          variation,
        });
        const isPartial = isLastDay && voyageNumber === 2 && direction === 'pulang';

        const scheduledDeparture = combineWibDateAndTime(date, schedule.departureTime);
        const actualDeparture = new Date(
          scheduledDeparture.getTime() + randomInt(random, 0, 12) * 60_000,
        );
        const actualArrival = new Date(
          actualDeparture.getTime() + randomInt(random, 110, 130) * 60_000,
        );
        const driverFilledAt = new Date(
          actualArrival.getTime() + randomInt(random, 10, 30) * 60_000,
        );
        const crewFilledAt = isPartial
          ? null
          : new Date(actualArrival.getTime() + randomInt(random, 20, 50) * 60_000);

        const issueRoll = random();

        if (issueRoll < 0.06) {
          const issue = issues[randomInt(random, 0, issues.length - 1)];
          const verificationRoll = random();
          let verificationStatus: VerificationStatus = VerificationStatus.terverifikasi;
          let verificationNotes: string | null = null;
          let verifiedById: string | null = owner.id;
          let verifiedAt: Date | null = crewFilledAt
            ? new Date(crewFilledAt.getTime() + randomInt(random, 60, 240) * 60_000)
            : null;

          if (isLastDay) {
            verificationStatus = VerificationStatus.menunggu;
            verifiedById = null;
            verifiedAt = null;
          } else if (dayOffset === 27 && direction === 'berangkat') {
            verificationStatus = VerificationStatus.dikembalikan;
            verificationNotes = 'Data BBM belum sesuai nota, mohon diperiksa ulang.';
          }

          const trip = await prisma.trip.create({
            data: {
              voyageId: voyage.id,
              scheduleId: schedule.id,
              date,
              actualDeparture,
              actualArrival,
              issueNotes: issue.note,
              driverFilledById: driver.id,
              driverFilledAt,
              passengerCount: isPartial ? null : passengerCount,
              crewFilledById: isPartial ? null : recorder.id,
              crewFilledAt,
              completenessStatus: isPartial
                ? CompletenessStatus.sebagian
                : CompletenessStatus.lengkap,
              verificationStatus,
              verifiedById,
              verifiedAt,
              verificationNotes,
              isDummy: true,
            },
          });

          if (issue.maintenanceCost !== null && maintenanceRecords.length < 8) {
            maintenanceRecords.push({
              vesselId: vessel.id,
              date,
              serviceType: issue.serviceType ?? 'Pemeriksaan',
              cost: issue.maintenanceCost,
              description: issue.note,
              sourceTripId: trip.id,
              isDummy: true,
            });
          }

          if (!isPartial) {
            const fuelLiters = getFuelLiters(passengerCount, roundTo(random() * 2 - 1, 2));

            await prisma.expense.createMany({
              data: [
                {
                  tripId: trip.id,
                  type: 'bbm',
                  liters: fuelLiters,
                  amount: getFuelAmount(fuelLiters),
                  description: 'Pembelian BBM solar',
                  receiptPhotoPath,
                  createdById: recorder.id,
                  isDummy: true,
                },
                ...(verificationRoll < 0.3
                  ? [
                      {
                        tripId: trip.id,
                        type: 'lainnya' as const,
                        liters: null,
                        amount: randomInt(random, 25, 100) * 1_000,
                        description: otherExpenses[randomInt(random, 0, otherExpenses.length - 1)],
                        receiptPhotoPath,
                        createdById: recorder.id,
                        isDummy: true,
                      },
                    ]
                  : []),
              ],
            });

            await prisma.revenue.create({
              data: {
                tripId: trip.id,
                amount: passengerCount * route.fare,
                source: 'penumpang',
                isDummy: true,
              },
            });
          }

          continue;
        }

        let verificationStatus: VerificationStatus = VerificationStatus.terverifikasi;
        let verificationNotes: string | null = null;
        let verifiedById: string | null = owner.id;
        let verifiedAt: Date | null = crewFilledAt
          ? new Date(crewFilledAt.getTime() + randomInt(random, 60, 240) * 60_000)
          : null;

        if (isLastDay) {
          verificationStatus = VerificationStatus.menunggu;
          verifiedById = null;
          verifiedAt = null;
        } else if (dayOffset === 27 && direction === 'berangkat') {
          verificationStatus = VerificationStatus.dikembalikan;
          verificationNotes = 'Data BBM belum sesuai nota, mohon diperiksa ulang.';
        }

        const trip = await prisma.trip.create({
          data: {
            voyageId: voyage.id,
            scheduleId: schedule.id,
            date,
            actualDeparture,
            actualArrival,
            issueNotes: null,
            driverFilledById: driver.id,
            driverFilledAt,
            passengerCount: isPartial ? null : passengerCount,
            crewFilledById: isPartial ? null : recorder.id,
            crewFilledAt,
            completenessStatus: isPartial
              ? CompletenessStatus.sebagian
              : CompletenessStatus.lengkap,
            verificationStatus,
            verifiedById,
            verifiedAt,
            verificationNotes,
            isDummy: true,
          },
        });

        if (!isPartial) {
          const fuelLiters = getFuelLiters(passengerCount, roundTo(random() * 2 - 1, 2));

          await prisma.expense.createMany({
            data: [
              {
                tripId: trip.id,
                type: 'bbm',
                liters: fuelLiters,
                amount: getFuelAmount(fuelLiters),
                description: 'Pembelian BBM solar',
                receiptPhotoPath,
                createdById: recorder.id,
                isDummy: true,
              },
              ...(random() < 0.3
                ? [
                    {
                      tripId: trip.id,
                      type: 'lainnya' as const,
                      liters: null,
                      amount: randomInt(random, 25, 100) * 1_000,
                      description: otherExpenses[randomInt(random, 0, otherExpenses.length - 1)],
                      receiptPhotoPath,
                      createdById: recorder.id,
                      isDummy: true,
                    },
                  ]
                : []),
            ],
          });

          await prisma.revenue.create({
            data: {
              tripId: trip.id,
              amount: passengerCount * route.fare,
              source: 'penumpang',
              isDummy: true,
            },
          });
        }
      }
    }
  }

  maintenanceRecords.push(
    {
      vesselId: vessels[0].id,
      date: addDays(startDate, 10),
      serviceType: 'Ganti oli mesin',
      cost: 450_000,
      description: 'Perawatan rutin 250 jam operasi.',
      sourceTripId: null,
      isDummy: true,
    },
    {
      vesselId: vessels[Math.min(1, vessels.length - 1)].id,
      date: addDays(startDate, 38),
      serviceType: 'Pemeriksaan lambung',
      cost: 350_000,
      description: 'Pemeriksaan dan pembersihan lambung.',
      sourceTripId: null,
      isDummy: true,
    },
  );

  await prisma.maintenanceRecord.createMany({ data: maintenanceRecords });

  const [voyages, trips, expenses, revenues, maintenance] = await Promise.all([
    prisma.voyage.count({ where: { isDummy: true } }),
    prisma.trip.count({ where: { isDummy: true } }),
    prisma.expense.count({ where: { isDummy: true } }),
    prisma.revenue.count({ where: { isDummy: true } }),
    prisma.maintenanceRecord.count({ where: { isDummy: true } }),
  ]);

  console.log('Seed data dummy selesai.');
  console.log(`- Pelayaran: ${voyages}`);
  console.log(`- Trip: ${trips}`);
  console.log(`- Pengeluaran: ${expenses}`);
  console.log(`- Pendapatan: ${revenues}`);
  console.log(`- Perawatan: ${maintenance}`);
  console.log('Semua baris operasional dummy ditandai is_dummy = true.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
