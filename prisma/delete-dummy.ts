import 'dotenv/config';

import { PrismaClient } from '@prisma/client';

import { deleteDummyData } from './seed-helpers';

const prisma = new PrismaClient();

async function main() {
  const counts = await deleteDummyData(prisma);

  console.log('Data dummy dihapus.');
  console.log(`- Pelayaran: ${counts.voyages}`);
  console.log(`- Kru pelayaran: ${counts.voyageCrew}`);
  console.log(`- Trip: ${counts.trips}`);
  console.log(`- Pengeluaran: ${counts.expenses}`);
  console.log(`- Pendapatan: ${counts.revenues}`);
  console.log(`- Perawatan: ${counts.maintenanceRecords}`);
  console.log(`- Prediksi: ${counts.predictions}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
