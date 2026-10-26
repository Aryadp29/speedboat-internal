import { randomInt } from 'node:crypto';

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { expect, test, type Page } from '@playwright/test';

import { PREDICTION_METHOD } from '../../src/features/predictions/model';
import { addDays, getWibDateOnly } from '../../src/lib/date';

const prisma = new PrismaClient();

function isolatedClientIp(): string {
  return `10.${randomInt(0, 256)}.${randomInt(0, 256)}.${randomInt(1, 255)}`;
}

async function loginAs(page: Page, username: string, password: string, home: RegExp) {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': isolatedClientIp() });
  await page.goto('/login');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await expect(page).toHaveURL(home);
}

interface PredictionFixture {
  scheduleId: string;
  voyageNumber: number;
  accuracyDate: Date;
}

async function createPredictionFixture(): Promise<PredictionFixture> {
  const today = getWibDateOnly();
  const voyageNumber = randomInt(1_000, 9_000);
  const [route, vessel, recorder] = await Promise.all([
    prisma.route.findFirstOrThrow({
      where: { origin: 'Makarti Jaya' },
      select: { id: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.vessel.findFirstOrThrow({
      where: { status: 'aktif' },
      select: { id: true },
      orderBy: { name: 'asc' },
    }),
    prisma.user.findUniqueOrThrow({
      where: { username: 'abk1' },
      select: { id: true },
    }),
  ]);
  const schedule = await prisma.schedule.create({
    data: {
      routeId: route.id,
      departureTime: '05:45',
      voyageNumber,
      direction: 'berangkat',
    },
    select: { id: true },
  });

  for (let dayOffset = 14; dayOffset >= 1; dayOffset -= 1) {
    const date = addDays(today, -dayOffset);

    await prisma.voyage.create({
      data: {
        date,
        voyageNumber,
        vesselId: vessel.id,
        isDummy: true,
        trips: {
          create: {
            schedule: {
              connect: {
                id: schedule.id,
              },
            },
            date,
            passengerCount: 20,
            completenessStatus: 'lengkap',
            verificationStatus: 'terverifikasi',
            verifiedAt: new Date(),
            isDummy: true,
            expenses: {
              create: {
                type: 'bbm',
                liters: 10.5,
                amount: 126_000,
                isDummy: true,
                createdBy: {
                  connect: {
                    id: recorder.id,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  const accuracyDate = addDays(today, -3);

  await prisma.prediction.create({
    data: {
      targetDate: accuracyDate,
      scheduleId: schedule.id,
      predictedPassengers: 18,
      predictedFuelLiters: 9.45,
      method: PREDICTION_METHOD,
      isDummy: true,
    },
  });

  return {
    scheduleId: schedule.id,
    voyageNumber,
    accuracyDate,
  };
}

async function cleanupPredictionFixture(fixture: PredictionFixture): Promise<void> {
  await prisma.prediction.deleteMany({
    where: {
      scheduleId: fixture.scheduleId,
    },
  });
  await prisma.voyage.deleteMany({
    where: {
      voyageNumber: fixture.voyageNumber,
    },
  });
  await prisma.schedule.deleteMany({
    where: {
      id: fixture.scheduleId,
    },
  });
}

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('owner melihat prediksi tujuh hari dan akurasi terhadap aktual', async ({ page }) => {
  let fixture: PredictionFixture | null = null;

  try {
    fixture = await createPredictionFixture();

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto('/owner/predictions');

    await expect(page.getByRole('heading', { name: 'Prediksi', exact: true })).toBeVisible();
    await expect(page.getByTestId('prediction-kpi-passengers')).toBeVisible();
    await expect(page.getByTestId('prediction-table')).toBeVisible();
    await expect(page.getByTestId('prediction-accuracy')).toBeVisible();

    const forecastRow = page
      .getByTestId('prediction-table')
      .locator('tbody tr')
      .filter({ hasText: `Voyage ${fixture.voyageNumber}` })
      .first();

    await expect(forecastRow).toContainText('20');
    await expect(forecastRow).toContainText('10,5 L');
    await expect(forecastRow).toContainText('Rp 2.000.000');

    const accuracyRow = page
      .getByTestId('prediction-accuracy-table')
      .locator('tbody tr')
      .filter({ hasText: `Voyage ${fixture.voyageNumber}` });

    await expect(accuracyRow).toContainText('18');
    await expect(accuracyRow).toContainText('20');
    await expect(accuracyRow).toContainText('10%');

    const horizonStart = addDays(getWibDateOnly(), 1);
    const savedForecasts = await prisma.prediction.count({
      where: {
        scheduleId: fixture.scheduleId,
        method: PREDICTION_METHOD,
        targetDate: {
          gte: horizonStart,
        },
      },
    });

    expect(savedForecasts).toBe(7);
    await expect(page.getByText('Diperbarui saat halaman ini dibuka')).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  } finally {
    if (fixture) {
      await cleanupPredictionFixture(fixture);

      // Regenerate the shared horizon after removing the fixture so other
      // schedules do not keep forecasts influenced by the test data.
      await page.goto('/owner/predictions');
    }
  }
});

test('sopir tidak dapat membuka prediksi owner', async ({ page }) => {
  await loginAs(page, 'sopir1', 'sopir123', /\/sopir$/);
  await page.goto('/owner/predictions');

  await expect(page).toHaveURL(/\/sopir$/);
  await expect(page.getByRole('heading', { name: 'Prediksi', exact: true })).toHaveCount(0);
});
