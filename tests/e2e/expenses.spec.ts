import { randomInt } from 'node:crypto';
import { access, unlink } from 'node:fs/promises';
import path from 'node:path';

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';

import { addDays, getWibDateOnly } from '../../src/lib/date';

const prisma = new PrismaClient();

const PNG_RECEIPT = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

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

async function createAssignedVoyage(date: Date, driverUsername: string) {
  const [driver, vessel, schedules, recorder, crewMember] = await Promise.all([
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
          { userId: recorder.id, isRecorder: true },
          { userId: crewMember.id, isRecorder: false },
        ],
      },
      trips: {
        create: schedules.map((schedule) => ({
          scheduleId: schedule.id,
          date,
        })),
      },
    },
    select: {
      id: true,
      trips: {
        orderBy: { schedule: { departureTime: 'asc' } },
        select: { id: true },
      },
    },
  });

  return voyage;
}

async function cleanupVoyagesForDate(date: Date): Promise<void> {
  const voyages = await prisma.voyage.findMany({
    where: { date },
    select: {
      id: true,
      trips: {
        select: {
          id: true,
          expenses: {
            select: {
              id: true,
              receiptPhotoPath: true,
            },
          },
        },
      },
    },
  });

  if (voyages.length === 0) {
    return;
  }

  const voyageIds = voyages.map((voyage) => voyage.id);
  const tripIds = voyages.flatMap((voyage) => voyage.trips.map((trip) => trip.id));
  const expenses = voyages.flatMap((voyage) => voyage.trips.flatMap((trip) => trip.expenses));
  const expenseIds = expenses.map((expense) => expense.id);

  await prisma.auditLog.deleteMany({
    where: {
      OR: [
        { entity: 'voyage', entityId: { in: voyageIds } },
        { entity: 'trip', entityId: { in: tripIds } },
        { entity: 'expense', entityId: { in: expenseIds } },
      ],
    },
  });

  await prisma.voyage.deleteMany({
    where: { id: { in: voyageIds } },
  });

  const uploadDir = path.resolve(process.env.UPLOAD_DIR ?? './storage/receipts');

  for (const expense of expenses) {
    if (!expense.receiptPhotoPath) {
      continue;
    }

    await unlink(path.join(uploadDir, expense.receiptPhotoPath)).catch(() => undefined);
  }
}

async function uploadReceipt(scope: Page | Locator, label: string) {
  await scope.getByLabel(label, { exact: true }).setInputFiles({
    name: 'nota-uji.png',
    mimeType: 'image/png',
    buffer: PNG_RECEIPT,
  });
}

async function openNewContextPage(
  browser: Browser,
  username: string,
  password: string,
  home: RegExp,
): Promise<{ page: Page; close: () => Promise<void> }> {
  const context = await browser.newContext();
  const page = await context.newPage();
  await loginAs(page, username, password, home);

  return {
    page,
    close: () => context.close(),
  };
}

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('ABK pencatat menyimpan penumpang, BBM, nota, dan pendapatan', async ({ page, browser }) => {
  const date = uniqueFutureDate();

  try {
    const voyage = await createAssignedVoyage(date, 'sopir1');

    await loginAs(page, 'abk1', 'abk123', /\/abk$/);
    await page.goto(`/abk/voyages/${voyage.id}`);

    const outbound = page.getByRole('region', { name: 'Trip Berangkat' });
    await outbound.getByLabel('Jumlah penumpang').fill('18');
    await outbound.getByLabel('Volume BBM (liter)').fill('12.5');
    await outbound.getByLabel('Biaya BBM (Rp)').fill('450000');
    await uploadReceipt(outbound, 'Foto nota BBM');
    await outbound.getByRole('button', { name: 'Simpan laporan ABK' }).click();

    await expect(page).toHaveURL(/\/abk\/voyages\/[^?]+\?saved=crew_report$/);
    await expect(page.getByText('Laporan ABK berhasil disimpan.')).toBeVisible();
    await expect(outbound.getByText('Sebagian')).toBeVisible();

    const trip = await prisma.trip.findFirstOrThrow({
      where: { voyageId: voyage.id },
      orderBy: { schedule: { departureTime: 'asc' } },
      select: {
        id: true,
        passengerCount: true,
        crewFilledById: true,
        crewFilledAt: true,
        completenessStatus: true,
        verificationStatus: true,
        schedule: {
          select: {
            route: {
              select: { fare: true },
            },
          },
        },
        expenses: {
          where: { voidedAt: null },
          select: {
            id: true,
            type: true,
            liters: true,
            amount: true,
            receiptPhotoPath: true,
          },
        },
        revenues: {
          select: { amount: true, source: true },
        },
      },
    });

    expect(trip.passengerCount).toBe(18);
    expect(trip.crewFilledById).not.toBeNull();
    expect(trip.crewFilledAt).not.toBeNull();
    expect(trip.completenessStatus).toBe('sebagian');
    expect(trip.verificationStatus).toBe('menunggu');

    const fuel = trip.expenses.find((expense) => expense.type === 'bbm');
    expect(fuel).toBeDefined();

    if (!fuel) {
      throw new Error('Fuel expense was not created');
    }

    expect(fuel.amount).toBe(450_000);
    expect(Number(fuel.liters)).toBe(12.5);
    expect(fuel.receiptPhotoPath).not.toBeNull();
    expect(trip.schedule.route.fare).not.toBeNull();
    expect(trip.revenues).toEqual([
      {
        amount: 18 * (trip.schedule.route.fare ?? 0),
        source: 'penumpang',
      },
    ]);

    const uploadDir = path.resolve(process.env.UPLOAD_DIR ?? './storage/receipts');
    await access(path.join(uploadDir, fuel.receiptPhotoPath ?? ''));

    const receiptResponse = await page.request.get(`/api/receipts/${fuel.id}`);
    expect(receiptResponse.status()).toBe(200);
    expect(receiptResponse.headers()['content-type']).toBe('image/png');

    const owner = await openNewContextPage(browser, 'owner1', 'owner123', /\/owner$/);

    try {
      const ownerReceipt = await owner.page.request.get(`/api/receipts/${fuel.id}`);
      expect(ownerReceipt.status()).toBe(200);

      await owner.page.goto(`/owner/voyages/${voyage.id}`);
      const ownerOutbound = owner.page.getByRole('region', { name: 'Berangkat' });
      await expect(ownerOutbound.getByText('18 orang')).toBeVisible();
      await expect(ownerOutbound.getByRole('link', { name: 'Lihat nota' })).toBeVisible();
    } finally {
      await owner.close();
    }

    const otherCrew = await openNewContextPage(browser, 'abk2', 'abk123', /\/abk$/);

    try {
      const crewReceipt = await otherCrew.page.request.get(`/api/receipts/${fuel.id}`);
      expect(crewReceipt.status()).toBe(200);

      const crewPage = await otherCrew.page.goto(`/abk/voyages/${voyage.id}`);
      expect(crewPage?.status()).toBe(200);
      await expect(
        otherCrew.page.getByText('Hanya ABK pencatat yang dapat mengisi data penumpang').first(),
      ).toBeVisible();
      await expect(otherCrew.page.getByRole('button', { name: 'Simpan laporan ABK' })).toHaveCount(
        0,
      );
    } finally {
      await otherCrew.close();
    }

    const unrelatedCrew = await openNewContextPage(browser, 'abk3', 'abk123', /\/abk$/);

    try {
      const forbiddenReceipt = await unrelatedCrew.page.request.get(`/api/receipts/${fuel.id}`);
      expect(forbiddenReceipt.status()).toBe(404);
    } finally {
      await unrelatedCrew.close();
    }
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('koreksi laporan BBM memperbarui baris yang sama tanpa mengganti nota', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const voyage = await createAssignedVoyage(date, 'sopir1');

    await loginAs(page, 'abk1', 'abk123', /\/abk$/);
    await page.goto(`/abk/voyages/${voyage.id}`);

    const outbound = page.getByRole('region', { name: 'Trip Berangkat' });
    await outbound.getByLabel('Jumlah penumpang').fill('14');
    await outbound.getByLabel('Volume BBM (liter)').fill('9');
    await outbound.getByLabel('Biaya BBM (Rp)').fill('320000');
    await uploadReceipt(outbound, 'Foto nota BBM');
    await outbound.getByRole('button', { name: 'Simpan laporan ABK' }).click();
    await expect(page).toHaveURL(/saved=crew_report$/);

    const firstFuel = await prisma.expense.findFirstOrThrow({
      where: { tripId: voyage.trips[0].id, type: 'bbm' },
      select: { id: true, receiptPhotoPath: true },
    });

    await outbound.getByLabel('Jumlah penumpang').fill('15');
    await outbound.getByLabel('Biaya BBM (Rp)').fill('340000');
    await outbound.getByRole('button', { name: 'Simpan laporan ABK' }).click();
    await expect(page).toHaveURL(/saved=crew_report$/);
    await expect
      .poll(async () => {
        const expense = await prisma.expense.findFirst({
          where: { tripId: voyage.trips[0].id, type: 'bbm' },
          select: { amount: true },
        });

        return expense?.amount;
      })
      .toBe(340_000);

    const fuelExpenses = await prisma.expense.findMany({
      where: { tripId: voyage.trips[0].id, type: 'bbm' },
      select: {
        id: true,
        amount: true,
        receiptPhotoPath: true,
      },
    });
    const trip = await prisma.trip.findUniqueOrThrow({
      where: { id: voyage.trips[0].id },
      select: { passengerCount: true },
    });

    expect(fuelExpenses).toHaveLength(1);
    expect(fuelExpenses[0]).toEqual({
      id: firstFuel.id,
      amount: 340_000,
      receiptPhotoPath: firstFuel.receiptPhotoPath,
    });
    expect(trip.passengerCount).toBe(15);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('ABK pencatat dapat menambah dan membatalkan pengeluaran lain', async ({ page, browser }) => {
  const date = uniqueFutureDate();

  try {
    const voyage = await createAssignedVoyage(date, 'sopir1');

    await loginAs(page, 'abk1', 'abk123', /\/abk$/);
    await page.goto(`/abk/voyages/${voyage.id}`);

    const outbound = page.getByRole('region', { name: 'Trip Berangkat' });
    await outbound.getByLabel('Jumlah penumpang').fill('20');
    await outbound.getByLabel('Volume BBM (liter)').fill('15');
    await outbound.getByLabel('Biaya BBM (Rp)').fill('500000');
    await uploadReceipt(outbound, 'Foto nota BBM');
    await outbound.getByRole('button', { name: 'Simpan laporan ABK' }).click();
    await expect(page).toHaveURL(/saved=crew_report$/);

    await outbound.getByLabel('Keterangan').fill('Biaya pelabuhan');
    await outbound.getByLabel('Nominal (Rp)').fill('25000');
    await uploadReceipt(outbound, 'Foto nota');
    await outbound.getByRole('button', { name: 'Tambah pengeluaran' }).click();

    await expect(page).toHaveURL(/saved=expense_added$/);
    await expect(page.getByText('Pengeluaran berhasil ditambahkan.')).toBeVisible();
    await expect(outbound.getByText('Biaya pelabuhan')).toBeVisible();

    const addedExpense = await prisma.expense.findFirstOrThrow({
      where: {
        tripId: voyage.trips[0].id,
        type: 'lainnya',
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        amount: true,
        description: true,
        receiptPhotoPath: true,
        voidedAt: true,
      },
    });

    expect(addedExpense.amount).toBe(25_000);
    expect(addedExpense.description).toBe('Biaya pelabuhan');
    expect(addedExpense.receiptPhotoPath).not.toBeNull();
    expect(addedExpense.voidedAt).toBeNull();

    const owner = await openNewContextPage(browser, 'owner1', 'owner123', /\/owner$/);

    try {
      await owner.page.goto(`/owner/voyages/${voyage.id}`);
      const ownerOutbound = owner.page.getByRole('region', { name: 'Berangkat' });
      await expect(ownerOutbound.getByText('Biaya pelabuhan')).toBeVisible();
      await expect(ownerOutbound.getByRole('link', { name: 'Lihat nota' }).last()).toHaveAttribute(
        'href',
        `/api/receipts/${addedExpense.id}`,
      );
    } finally {
      await owner.close();
    }

    await outbound.getByRole('button', { name: 'Batalkan' }).click();
    await expect(page).toHaveURL(/saved=expense_voided$/);
    await expect(
      page.getByText('Pengeluaran dibatalkan. Riwayatnya tetap tersimpan.'),
    ).toBeVisible();
    await expect(outbound.getByText('Biaya pelabuhan')).toHaveCount(0);

    const voidedExpense = await prisma.expense.findUniqueOrThrow({
      where: { id: addedExpense.id },
      select: {
        voidedAt: true,
        voidedById: true,
      },
    });

    expect(voidedExpense.voidedAt).not.toBeNull();
    expect(voidedExpense.voidedById).not.toBeNull();
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('laporan ABK yang dikembalikan dapat diperbaiki dan masuk antrean lagi', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const voyage = await createAssignedVoyage(date, 'sopir1');

    await prisma.trip.update({
      where: { id: voyage.trips[0].id },
      data: {
        verificationStatus: 'dikembalikan',
        verificationNotes: 'Foto nota BBM kurang jelas.',
      },
    });

    await loginAs(page, 'abk1', 'abk123', /\/abk$/);
    await page.goto(`/abk/voyages/${voyage.id}`);

    const outbound = page.getByRole('region', { name: 'Trip Berangkat' });
    await expect(outbound.getByText(/Foto nota BBM kurang jelas/)).toBeVisible();
    await outbound.getByLabel('Jumlah penumpang').fill('16');
    await outbound.getByLabel('Volume BBM (liter)').fill('10');
    await outbound.getByLabel('Biaya BBM (Rp)').fill('350000');
    await uploadReceipt(outbound, 'Foto nota BBM');
    await outbound.getByRole('button', { name: 'Simpan laporan ABK' }).click();

    await expect(page).toHaveURL(/saved=crew_report$/);
    await expect(outbound.getByText(/Dikembalikan Owner/)).toHaveCount(0);

    const trip = await prisma.trip.findUniqueOrThrow({
      where: { id: voyage.trips[0].id },
      select: {
        verificationStatus: true,
        verificationNotes: true,
        verifiedAt: true,
        completenessStatus: true,
      },
    });

    expect(trip.verificationStatus).toBe('menunggu');
    expect(trip.verificationNotes).toBeNull();
    expect(trip.verifiedAt).toBeNull();
    expect(trip.completenessStatus).toBe('sebagian');
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('nota dengan tipe berkas tidak didukung ditolak', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const voyage = await createAssignedVoyage(date, 'sopir1');

    await loginAs(page, 'abk1', 'abk123', /\/abk$/);
    await page.goto(`/abk/voyages/${voyage.id}`);

    const outbound = page.getByRole('region', { name: 'Trip Berangkat' });
    await outbound.getByLabel('Jumlah penumpang').fill('12');
    await outbound.getByLabel('Volume BBM (liter)').fill('8');
    await outbound.getByLabel('Biaya BBM (Rp)').fill('300000');
    await outbound.getByLabel('Foto nota BBM', { exact: true }).setInputFiles({
      name: 'nota.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('bukan foto nota'),
    });
    await outbound.getByRole('button', { name: 'Simpan laporan ABK' }).click();

    await expect(
      page.getByText('Foto nota harus berupa JPG, PNG, WebP, atau PDF yang valid.'),
    ).toBeVisible();

    const expenses = await prisma.expense.count({
      where: { tripId: voyage.trips[0].id },
    });

    expect(expenses).toBe(0);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('ABK non-pencatat tidak melihat form input', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const voyage = await createAssignedVoyage(date, 'sopir1');

    await loginAs(page, 'abk2', 'abk123', /\/abk$/);
    await page.goto(`/abk/voyages/${voyage.id}`);

    await expect(
      page.getByText('Hanya ABK pencatat yang dapat mengisi data penumpang').first(),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Simpan laporan ABK' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Tambah pengeluaran' })).toHaveCount(0);
    await expect(page.getByText('Anda pencatat')).toHaveCount(0);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});
