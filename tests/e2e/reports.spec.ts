import { randomInt } from 'node:crypto';

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { expect, test, type Page } from '@playwright/test';

import { addDays, combineWibDateAndTime, formatDateOnly, getWibDateOnly } from '../../src/lib/date';

const prisma = new PrismaClient();

function isolatedClientIp(): string {
  return `10.${randomInt(0, 256)}.${randomInt(0, 256)}.${randomInt(1, 255)}`;
}

function uniquePastDate(): Date {
  return addDays(getWibDateOnly(), -(1_500 + randomInt(0, 20_000)));
}

async function loginAs(page: Page, username: string, password: string, home: RegExp) {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': isolatedClientIp() });
  await page.goto('/login');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await expect(page).toHaveURL(home);
}

async function createReportFixture(date: Date) {
  const [driver, recorder, owner, vessels, schedules] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { username: 'sopir1' },
      select: { id: true },
    }),
    prisma.user.findUniqueOrThrow({
      where: { username: 'abk1' },
      select: { id: true },
    }),
    prisma.user.findUniqueOrThrow({
      where: { username: 'owner1' },
      select: { id: true },
    }),
    prisma.vessel.findMany({
      where: { status: 'aktif' },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
      take: 2,
    }),
    prisma.schedule.findMany({
      where: { voyageNumber: 1 },
      orderBy: { departureTime: 'asc' },
      select: { id: true, departureTime: true },
    }),
  ]);

  const vessel = vessels[0];
  const otherVessel = vessels[1];

  if (!vessel || !otherVessel) {
    throw new Error('Laporan E2E membutuhkan minimal dua kapal aktif.');
  }

  if (schedules.length < 2) {
    throw new Error('Laporan E2E membutuhkan dua jadwal voyage 1.');
  }

  const voyage = await prisma.voyage.create({
    data: {
      date,
      voyageNumber: 1,
      vesselId: vessel.id,
      driverId: driver.id,
      crew: {
        create: [{ userId: recorder.id, isRecorder: true }],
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

  const trips = await prisma.trip.findMany({
    where: { voyageId: voyage.id },
    orderBy: { schedule: { departureTime: 'asc' } },
    select: { id: true },
  });

  if (trips.length !== 2) {
    throw new Error('Laporan E2E membutuhkan dua trip.');
  }

  const [outbound, inbound] = trips;
  const serviceType = `E2E Laporan ${randomInt(100_000, 999_999)} Servis mesin`;

  await prisma.trip.update({
    where: { id: outbound.id },
    data: {
      actualDeparture: combineWibDateAndTime(date, '06:05'),
      actualArrival: combineWibDateAndTime(date, '12:10'),
      driverFilledById: driver.id,
      driverFilledAt: new Date(),
      passengerCount: 10,
      crewFilledById: recorder.id,
      crewFilledAt: new Date(),
      completenessStatus: 'lengkap',
      verificationStatus: 'terverifikasi',
      verifiedById: owner.id,
      verifiedAt: new Date(),
      revenues: {
        create: [{ amount: 1_000_000, source: 'penumpang' }],
      },
      expenses: {
        create: [
          {
            type: 'bbm',
            amount: 200_000,
            createdById: recorder.id,
          },
          {
            type: 'lainnya',
            amount: 50_000,
            description: 'Biaya pelabuhan',
            createdById: recorder.id,
          },
        ],
      },
    },
  });

  await prisma.trip.update({
    where: { id: inbound.id },
    data: {
      actualDeparture: combineWibDateAndTime(date, '13:00'),
      actualArrival: combineWibDateAndTime(date, '18:15'),
      driverFilledById: driver.id,
      driverFilledAt: new Date(),
      passengerCount: 15,
      crewFilledById: recorder.id,
      crewFilledAt: new Date(),
      completenessStatus: 'lengkap',
      verificationStatus: 'terverifikasi',
      verifiedById: owner.id,
      verifiedAt: new Date(),
      revenues: {
        create: [{ amount: 1_500_000, source: 'penumpang' }],
      },
      expenses: {
        create: [
          {
            type: 'bbm',
            amount: 300_000,
            createdById: recorder.id,
          },
        ],
      },
    },
  });

  await prisma.maintenanceRecord.create({
    data: {
      vesselId: vessel.id,
      date,
      serviceType,
      cost: 400_000,
      description: 'Perawatan untuk pengujian laporan.',
    },
  });

  return {
    vesselId: vessel.id,
    vesselName: vessel.name,
    otherVesselId: otherVessel.id,
    serviceType,
  };
}

async function cleanupReportFixture(date: Date, serviceType: string): Promise<void> {
  await prisma.maintenanceRecord.deleteMany({
    where: { serviceType, date },
  });
  await prisma.voyage.deleteMany({
    where: { date },
  });
}

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('owner melihat laporan terverifikasi dan memfilter per kapal', async ({ page }) => {
  const date = uniquePastDate();
  const dateValue = formatDateOnly(date);
  let fixture: Awaited<ReturnType<typeof createReportFixture>> | null = null;

  try {
    fixture = await createReportFixture(date);

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto(`/owner/reports?from=${dateValue}&to=${dateValue}`);

    await expect(page.getByRole('heading', { name: 'Laporan', exact: true })).toBeVisible();
    await expect(page.getByTestId('kpi-passengers')).toContainText('25');
    await expect(page.getByTestId('kpi-revenue')).toContainText('Rp 2.500.000');
    await expect(page.getByTestId('kpi-cost')).toContainText('Rp 950.000');
    await expect(page.getByTestId('kpi-net')).toContainText('Rp 1.550.000');

    await expect(page.getByTestId('finance-chart')).toBeVisible();
    await expect(page.getByTestId('finance-chart').locator('svg')).toBeVisible();
    await expect(page.getByTestId('cost-chart')).toBeVisible();
    await expect(page.getByTestId('cost-chart').locator('svg')).toBeVisible();
    await expect(page.getByTestId('voyage-table')).toContainText(fixture.vesselName);
    await expect(page.getByTestId('vessel-table')).toContainText('Rp 1.550.000');
    await expect(page.getByTestId('maintenance-table')).toContainText(fixture.serviceType);

    await page.getByLabel('Kapal').selectOption(fixture.otherVesselId);
    await page.getByRole('button', { name: 'Terapkan' }).click();

    await expect(page).toHaveURL(new RegExp(`vesselId=${fixture.otherVesselId}`));
    await expect(page.getByText('Belum ada trip terverifikasi pada periode ini.')).toBeVisible();
    await expect(page.getByTestId('kpi-passengers')).toContainText('0');
    await expect(page.getByTestId('kpi-revenue')).toContainText('Rp 0');
    await expect(page.getByTestId('kpi-cost')).toContainText('Rp 0');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  } finally {
    if (fixture) {
      await cleanupReportFixture(date, fixture.serviceType);
    }
  }
});

test('dasbor owner menampilkan ringkasan dan tautan laporan', async ({ page }) => {
  await loginAs(page, 'owner1', 'owner123', /\/owner$/);

  await expect(page.getByRole('heading', { name: /Selamat datang, Pemilik Satu/ })).toBeVisible();
  await expect(page.getByTestId('kpi-passengers')).toBeVisible();
  await expect(page.getByTestId('kpi-revenue')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Lihat laporan' })).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test('sopir tidak dapat membuka laporan owner', async ({ page }) => {
  await loginAs(page, 'sopir1', 'sopir123', /\/sopir$/);
  await page.goto('/owner/reports');

  await expect(page).toHaveURL(/\/sopir$/);
  await expect(page.getByRole('heading', { name: 'Laporan', exact: true })).toHaveCount(0);
});

test('laporan menolak rentang tanggal terbalik', async ({ page }) => {
  await loginAs(page, 'owner1', 'owner123', /\/owner$/);
  await page.goto('/owner/reports?from=2026-10-31&to=2026-10-01');

  await expect(
    page.getByText('Tanggal awal harus sama dengan atau sebelum tanggal akhir.'),
  ).toBeVisible();
  await expect(page.getByTestId('kpi-passengers')).toHaveCount(0);
});
