import { randomInt, randomUUID } from 'node:crypto';

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { expect, test, type Page } from '@playwright/test';

const prisma = new PrismaClient();

function isolatedClientIp(): string {
  return `10.${randomInt(0, 256)}.${randomInt(0, 256)}.${randomInt(1, 255)}`;
}

async function loginAsOwner(page: Page): Promise<void> {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': isolatedClientIp() });
  await page.goto('/login');
  await page.getByLabel('Username').fill('owner1');
  await page.getByLabel('Password').fill('owner123');
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await expect(page).toHaveURL(/\/owner$/);
}

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('owner dapat membuka navigasi master data dari menu mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginAsOwner(page);

  await page.getByRole('button', { name: 'Buka menu' }).click();
  await page.getByRole('link', { name: 'Kapal', exact: true }).click();

  await expect(page).toHaveURL(/\/owner\/vessels$/);
  await expect(page.getByRole('heading', { name: 'Kapal', exact: true })).toBeVisible();
});

test('owner dapat menambah dan mengubah akun pengguna', async ({ page }) => {
  const suffix = randomUUID().slice(0, 8);
  const username = `uji_${suffix}`;
  const name = `Pengguna Uji ${suffix}`;
  const updatedName = `Pengguna Ubah ${suffix}`;

  try {
    await loginAsOwner(page);
    await page.goto('/owner/users');

    await page.getByRole('link', { name: 'Tambah akun' }).click();
    await page.getByLabel('Nama lengkap').fill(name);
    await page.getByLabel('Username').fill(username);
    await page.getByLabel('Role').selectOption('sopir');
    await page.getByLabel('Nomor telepon (opsional)').fill('081234567890');
    await page.getByLabel('Password', { exact: true }).fill('rahasia123');
    await page.getByLabel('Konfirmasi password', { exact: true }).fill('rahasia123');
    await page.getByRole('button', { name: 'Simpan akun' }).click();

    await expect(page).toHaveURL(/\/owner\/users\?saved=created/);
    const row = page.getByRole('row').filter({ hasText: username });
    await expect(row).toContainText(name);
    await expect(row).toContainText('Sopir');

    await row.getByRole('link', { name: 'Ubah' }).click();
    await page.getByLabel('Nama lengkap').fill(updatedName);
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();

    await expect(page).toHaveURL(/\/owner\/users\?saved=updated/);
    await expect(page.getByRole('row').filter({ hasText: username })).toContainText(updatedName);
  } finally {
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (user) {
      await prisma.auditLog.deleteMany({
        where: { OR: [{ entityId: user.id }, { userId: user.id }] },
      });
      await prisma.user.delete({ where: { id: user.id } }).catch((error) => {
        console.warn('Failed to clean up test user', error);
      });
    }
  }
});

test('owner dapat menambah dan mengubah kapal', async ({ page }) => {
  const suffix = randomUUID().slice(0, 8);
  const name = `Kapal Uji ${suffix}`;

  try {
    await loginAsOwner(page);
    await page.goto('/owner/vessels');

    await page.getByRole('link', { name: 'Tambah kapal' }).click();
    await page.getByLabel('Nama kapal').fill(name);
    await page.getByLabel('Kapasitas penumpang').fill('40');
    await page.getByLabel('Status').selectOption('aktif');
    await page.getByLabel('Tanggal berlaku dokumen').fill('2027-12-31');
    await page.getByRole('button', { name: 'Simpan kapal' }).click();

    await expect(page).toHaveURL(/\/owner\/vessels\?saved=created/);
    const row = page.getByRole('row').filter({ hasText: name });
    await expect(row).toContainText('40 penumpang');

    await row.getByRole('link', { name: 'Ubah' }).click();
    await page.getByLabel('Kapasitas penumpang').fill('45');
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();

    await expect(page).toHaveURL(/\/owner\/vessels\?saved=updated/);
    await expect(page.getByRole('row').filter({ hasText: name })).toContainText('45 penumpang');
  } finally {
    const vessel = await prisma.vessel.findUnique({
      where: { name },
      select: { id: true },
    });

    if (vessel) {
      await prisma.auditLog.deleteMany({ where: { entityId: vessel.id } });
      await prisma.vessel.delete({ where: { id: vessel.id } }).catch((error) => {
        console.warn('Failed to clean up test vessel', error);
      });
    }
  }
});

test('owner dapat menambah rute, jadwal, lalu mengubah jam jadwal', async ({ page }) => {
  const suffix = randomUUID().slice(0, 8);
  const origin = `Dermaga Uji A ${suffix}`;
  const destination = `Dermaga Uji B ${suffix}`;
  let routeId: string | undefined;

  try {
    await loginAsOwner(page);
    await page.goto('/owner/routes/new');

    await page.getByLabel('Asal').fill(origin);
    await page.getByLabel('Tujuan').fill(destination);
    await page.getByLabel('Tarif per penumpang').fill('125000');
    await page.getByRole('button', { name: 'Simpan rute' }).click();

    await expect(page).toHaveURL(/\/owner\/routes\?saved=created/);
    await expect(page.getByRole('row').filter({ hasText: origin })).toContainText('Rp 125.000');

    const route = await prisma.route.findFirst({
      where: { origin, destination },
      select: { id: true },
    });
    routeId = route?.id;

    await page.goto('/owner/schedules/new');
    await page.getByLabel('Rute').selectOption({ label: `${origin} → ${destination}` });
    await page.getByLabel('Nomor voyage').fill('3');
    await page.getByLabel('Jam berangkat (WIB)').fill('06:30');
    await page.getByLabel('Arah').selectOption('berangkat');
    await page.getByRole('button', { name: 'Simpan jadwal' }).click();

    await expect(page).toHaveURL(/\/owner\/schedules\?saved=created/);
    const row = page.getByRole('row').filter({ hasText: origin });
    await expect(row).toContainText('06:30 WIB');

    await row.getByRole('link', { name: 'Ubah' }).click();
    await page.getByLabel('Jam berangkat (WIB)').fill('07:00');
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();

    await expect(page).toHaveURL(/\/owner\/schedules\?saved=updated/);
    await expect(page.getByRole('row').filter({ hasText: origin })).toContainText('07:00 WIB');
  } finally {
    if (!routeId) {
      const route = await prisma.route.findFirst({
        where: { origin, destination },
        select: { id: true },
      });
      routeId = route?.id;
    }

    if (routeId) {
      const schedules = await prisma.schedule.findMany({
        where: { routeId },
        select: { id: true },
      });
      const scheduleIds = schedules.map((schedule) => schedule.id);

      const trips = await prisma.trip.findMany({
        where: { scheduleId: { in: scheduleIds } },
        select: { id: true, voyageId: true },
      });
      const tripIds = trips.map((trip) => trip.id);
      const voyageIds = [...new Set(trips.map((trip) => trip.voyageId))];

      await prisma.$transaction(async (tx) => {
        await tx.auditLog.deleteMany({
          where: {
            entityId: {
              in: [...(routeId ? [routeId] : []), ...scheduleIds, ...tripIds, ...voyageIds],
            },
          },
        });
        await tx.trip.deleteMany({ where: { id: { in: tripIds } } });

        for (const voyageId of voyageIds) {
          const remainingTrips = await tx.trip.count({ where: { voyageId } });

          if (remainingTrips === 0) {
            await tx.voyageCrew.deleteMany({ where: { voyageId } });
            await tx.voyage.delete({ where: { id: voyageId } });
          }
        }

        await tx.schedule.deleteMany({ where: { id: { in: scheduleIds } } });
        await tx.route.delete({ where: { id: routeId } });
      });
    }
  }
});
