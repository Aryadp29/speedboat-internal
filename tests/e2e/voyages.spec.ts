import { randomInt } from 'node:crypto';

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { expect, test, type Page } from '@playwright/test';

import { addDays, formatDateOnly, getWibDateOnly } from '../../src/lib/date';

const prisma = new PrismaClient();

function isolatedClientIp(): string {
  return `10.${randomInt(0, 256)}.${randomInt(0, 256)}.${randomInt(1, 255)}`;
}

function uniqueFutureDate(): Date {
  return addDays(getWibDateOnly(), 1_500 + randomInt(0, 20_000));
}

async function loginAs(page: Page, username: string, password: string, home: RegExp) {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': isolatedClientIp() });
  await page.goto('/login');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await expect(page).toHaveURL(home);
}

async function cleanupVoyagesForDate(date: Date): Promise<void> {
  const voyages = await prisma.voyage.findMany({
    where: { date },
    select: {
      id: true,
      trips: {
        select: { id: true },
      },
    },
  });

  if (voyages.length === 0) {
    return;
  }

  const voyageIds = voyages.map((voyage) => voyage.id);
  const tripIds = voyages.flatMap((voyage) => voyage.trips.map((trip) => trip.id));

  await prisma.auditLog.deleteMany({
    where: {
      OR: [
        { entity: 'voyage', entityId: { in: voyageIds } },
        { entity: 'trip', entityId: { in: tripIds } },
      ],
    },
  });

  await prisma.voyage.deleteMany({
    where: { id: { in: voyageIds } },
  });
}

async function createAssignedVoyage(date: Date, driverUsername: string) {
  const [driver, vessel, schedules, abk1, abk2] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { username: driverUsername },
      select: { id: true },
    }),
    prisma.vessel.findFirstOrThrow({
      where: { status: 'aktif' },
      orderBy: { name: 'asc' },
      select: { id: true },
    }),
    prisma.schedule.findMany({
      where: { voyageNumber: 1 },
      orderBy: { departureTime: 'asc' },
      select: { id: true },
    }),
    prisma.user.findUniqueOrThrow({
      where: { username: 'abk1' },
      select: { id: true },
    }),
    prisma.user.findUniqueOrThrow({
      where: { username: 'abk2' },
      select: { id: true },
    }),
  ]);

  const voyage = await prisma.voyage.create({
    data: {
      date,
      voyageNumber: 1,
      vesselId: vessel.id,
      driverId: driver.id,
      crew: {
        create: [
          { userId: abk1.id, isRecorder: true },
          { userId: abk2.id, isRecorder: false },
        ],
      },
      trips: {
        create: schedules.map((schedule) => ({
          scheduleId: schedule.id,
          date,
        })),
      },
    },
    select: { id: true },
  });

  return voyage.id;
}

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('owner dapat membuat dan menetapkan pelayaran harian', async ({ page }) => {
  const date = uniqueFutureDate();
  const dateValue = formatDateOnly(date);

  try {
    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto(`/owner/voyages?date=${dateValue}`);

    await expect(page.getByRole('heading', { name: 'Pelayaran', exact: true })).toBeVisible();
    await expect(page.getByText('Voyage 1', { exact: true })).toBeVisible();
    await expect(page.getByText('Voyage 2', { exact: true })).toBeVisible();

    const primaryVoyage = await prisma.voyage.findFirstOrThrow({
      where: { date, voyageNumber: 1 },
      select: {
        id: true,
        trips: { select: { id: true } },
      },
    });
    const secondVoyage = await prisma.voyage.findFirstOrThrow({
      where: { date, voyageNumber: 2 },
      select: { id: true },
    });

    expect(primaryVoyage.trips).toHaveLength(2);
    expect(secondVoyage.id).not.toBe(primaryVoyage.id);

    await page.getByRole('link', { name: 'Atur penugasan' }).first().click();
    await expect(page.getByRole('heading', { name: 'Voyage 1', exact: true })).toBeVisible();
    await page.getByLabel('Kapal').selectOption({ index: 1 });
    await page.getByLabel('Sopir').selectOption({ index: 1 });
    await page.getByRole('checkbox').nth(0).check();
    await page.getByRole('checkbox').nth(1).check();
    await expect(page.getByLabel('Pencatat').locator('option')).toHaveCount(3);
    await page.getByLabel('Pencatat').selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Simpan penugasan' }).click();

    await expect(page).toHaveURL(/\/owner\/voyages\/[^?]+\?saved=assigned$/);
    await expect(page.getByText('Penugasan pelayaran berhasil disimpan.')).toBeVisible();
    await expect(page.getByText('Sudah ditugaskan').first()).toBeVisible();

    const voyage = await prisma.voyage.findUniqueOrThrow({
      where: { id: primaryVoyage.id },
      select: {
        vesselId: true,
        driverId: true,
        crew: {
          select: {
            userId: true,
            isRecorder: true,
          },
        },
      },
    });

    expect(voyage.vesselId).not.toBeNull();
    expect(voyage.driverId).not.toBeNull();
    expect(voyage.crew).toHaveLength(2);
    expect(voyage.crew.filter((member) => member.isRecorder)).toHaveLength(1);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('sopir dapat mengisi trip miliknya dan tidak dapat membuka trip sopir lain', async ({
  page,
}) => {
  const date = uniqueFutureDate();
  const dateValue = formatDateOnly(date);

  try {
    const voyageId = await createAssignedVoyage(date, 'sopir1');
    const otherVoyage = await prisma.voyage.findFirstOrThrow({
      where: {
        isDummy: true,
        driver: {
          username: 'sopir2',
        },
      },
      select: { id: true },
    });

    await loginAs(page, 'sopir1', 'sopir123', /\/sopir$/);
    await page.goto(`/sopir/voyages/${voyageId}`);

    const outbound = page.getByRole('region', { name: 'Trip Berangkat' });
    await outbound.getByLabel('Jam berangkat aktual (WIB)').fill(`${dateValue}T06:05`);
    await outbound.getByLabel('Jam tiba aktual (WIB)').fill(`${dateValue}T12:10`);
    await outbound.getByLabel('Kendala (opsional)').fill('Gelombang tinggi di perjalanan pulang.');
    await outbound.getByRole('button', { name: 'Simpan laporan trip' }).click();

    await expect(page).toHaveURL(/\/sopir\/voyages\/[^?]+\?saved=reported$/);
    await expect(page.getByText('Laporan trip berhasil disimpan.')).toBeVisible();
    await expect(outbound.getByText('Sebagian')).toBeVisible();

    const trip = await prisma.trip.findFirstOrThrow({
      where: { voyageId },
      orderBy: { schedule: { departureTime: 'asc' } },
      select: {
        actualDeparture: true,
        actualArrival: true,
        driverFilledById: true,
        completenessStatus: true,
        issueNotes: true,
      },
    });

    expect(trip.actualDeparture?.toISOString()).toBe(
      new Date(`${dateValue}T06:05:00+07:00`).toISOString(),
    );
    expect(trip.actualArrival?.toISOString()).toBe(
      new Date(`${dateValue}T12:10:00+07:00`).toISOString(),
    );
    expect(trip.driverFilledById).not.toBeNull();
    expect(trip.completenessStatus).toBe('sebagian');
    expect(trip.issueNotes).toBe('Gelombang tinggi di perjalanan pulang.');

    const forbidden = await page.goto(`/sopir/voyages/${otherVoyage.id}`);
    expect(forbidden?.status()).toBe(404);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('ABK hanya dapat membuka pelayaran tempat ia ditugaskan', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const voyageId = await createAssignedVoyage(date, 'sopir1');
    const abk1 = await prisma.user.findUniqueOrThrow({
      where: { username: 'abk1' },
      select: { id: true },
    });
    const otherVoyage = await prisma.voyage.findFirstOrThrow({
      where: {
        crew: {
          none: { userId: abk1.id },
        },
      },
      select: { id: true },
    });

    await loginAs(page, 'abk1', 'abk123', /\/abk$/);
    await page.goto(`/abk/voyages/${voyageId}`);

    await expect(page.getByText('Anda pencatat').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Simpan laporan ABK' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Tambah pengeluaran' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Simpan laporan trip' })).toHaveCount(0);

    const forbidden = await page.goto(`/abk/voyages/${otherVoyage.id}`);
    expect(forbidden?.status()).toBe(404);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});
