import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

import { MASTER_ROUTES, MASTER_SCHEDULES, MASTER_USERS, MASTER_VESSELS } from './seed-data';

const prisma = new PrismaClient();

async function main() {
  const passwordHashes = new Map<string, string>();

  for (const user of MASTER_USERS) {
    let passwordHash = passwordHashes.get(user.password);

    if (!passwordHash) {
      passwordHash = await bcrypt.hash(user.password, 12);
      passwordHashes.set(user.password, passwordHash);
    }

    await prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        name: user.name,
        username: user.username,
        passwordHash,
        role: user.role,
        phone: user.phone,
        active: true,
      },
      update: {
        name: user.name,
        username: user.username,
        role: user.role,
        phone: user.phone,
        active: true,
      },
    });
  }

  for (const vessel of MASTER_VESSELS) {
    await prisma.vessel.upsert({
      where: { id: vessel.id },
      create: vessel,
      update: {
        name: vessel.name,
        capacity: vessel.capacity,
        status: vessel.status,
        documentExpiryDate: vessel.documentExpiryDate,
      },
    });
  }

  for (const route of MASTER_ROUTES) {
    await prisma.route.upsert({
      where: { id: route.id },
      create: route,
      update: {
        origin: route.origin,
        destination: route.destination,
        fare: route.fare,
      },
    });
  }

  for (const schedule of MASTER_SCHEDULES) {
    await prisma.schedule.upsert({
      where: { id: schedule.id },
      create: schedule,
      update: {
        routeId: schedule.routeId,
        departureTime: schedule.departureTime,
        voyageNumber: schedule.voyageNumber,
        direction: schedule.direction,
      },
    });
  }

  const [users, vessels, routes, schedules] = await Promise.all([
    prisma.user.count(),
    prisma.vessel.count(),
    prisma.route.count(),
    prisma.schedule.count(),
  ]);

  console.log('Seed master selesai.');
  console.log(`- User: ${users}`);
  console.log(`- Kapal: ${vessels}`);
  console.log(`- Rute: ${routes}`);
  console.log(`- Jadwal: ${schedules}`);
  console.log('Akun development: owner1/owner123, sopir1/sopir123, abk1/abk123');
  console.log('Ganti password akun development sebelum dipakai di lingkungan nyata.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
