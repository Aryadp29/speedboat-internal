import { randomInt } from 'node:crypto';

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { expect, test, type Browser, type Page } from '@playwright/test';

import { addDays, combineWibDateAndTime, formatDateOnly, getWibDateOnly } from '../../src/lib/date';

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

async function createCompleteVoyage(date: Date) {
  const [driver, recorder, crewMember, vessel, schedules] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { username: 'sopir1' },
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
    select: { id: true },
  });

  const trips = await prisma.trip.findMany({
    where: { voyageId: voyage.id },
    orderBy: { schedule: { departureTime: 'asc' } },
    select: { id: true },
  });

  await prisma.trip.updateMany({
    where: { voyageId: voyage.id },
    data: {
      actualDeparture: combineWibDateAndTime(date, '06:05'),
      actualArrival: combineWibDateAndTime(date, '12:10'),
      driverFilledById: driver.id,
      driverFilledAt: new Date(),
      passengerCount: 18,
      crewFilledById: recorder.id,
      crewFilledAt: new Date(),
      completenessStatus: 'lengkap',
    },
  });

  return {
    voyageId: voyage.id,
    tripIds: trips.map((trip) => trip.id),
  };
}

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('owner memverifikasi trip lengkap, mengunci data, lalu dapat membuka kembali', async ({
  page,
  browser,
}) => {
  const date = uniqueFutureDate();
  const dateValue = formatDateOnly(date);

  try {
    const { voyageId, tripIds } = await createCompleteVoyage(date);
    const outboundTripId = tripIds[0];

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto('/owner/verifications');

    await expect(page.getByRole('heading', { name: 'Verifikasi', exact: true })).toBeVisible();
    const queueLink = page.locator(`a[href="/owner/voyages/${voyageId}#trip-${outboundTripId}"]`);
    await expect(queueLink).toBeVisible();
    await queueLink.click();

    const outbound = page.getByRole('region', { name: 'Berangkat' });
    await expect(outbound.getByText('Laporan sudah lengkap. Periksa data')).toBeVisible();
    await outbound.getByRole('button', { name: 'Verifikasi trip' }).click();

    await expect(page).toHaveURL(/saved=verified$/);
    await expect(
      page.getByText('Trip berhasil diverifikasi dan data telah dikunci.'),
    ).toBeVisible();
    await expect(outbound.getByText('Terverifikasi', { exact: true }).first()).toBeVisible();

    const verifiedTrip = await prisma.trip.findUniqueOrThrow({
      where: { id: outboundTripId },
      select: {
        verificationStatus: true,
        verificationNotes: true,
        verifiedAt: true,
        verifiedBy: {
          select: { username: true },
        },
      },
    });

    expect(verifiedTrip.verificationStatus).toBe('terverifikasi');
    expect(verifiedTrip.verificationNotes).toBeNull();
    expect(verifiedTrip.verifiedAt).not.toBeNull();
    expect(verifiedTrip.verifiedBy?.username).toBe('owner1');

    const verifyAudit = await prisma.auditLog.findFirst({
      where: {
        action: 'trip.verify',
        entity: 'trip',
        entityId: outboundTripId,
      },
      select: { id: true },
    });
    expect(verifyAudit).not.toBeNull();

    const driver = await openNewContextPage(browser, 'sopir1', 'sopir123', /\/sopir$/);

    try {
      await driver.page.goto(`/sopir/voyages/${voyageId}`);
      const driverOutbound = driver.page.getByRole('region', { name: 'Trip Berangkat' });
      await expect(
        driverOutbound.getByText('Laporan sudah terverifikasi dan tidak dapat diubah.'),
      ).toBeVisible();
      await expect(driverOutbound.getByRole('button', { name: 'Simpan laporan trip' })).toHaveCount(
        0,
      );
    } finally {
      await driver.close();
    }

    const crew = await openNewContextPage(browser, 'abk1', 'abk123', /\/abk$/);

    try {
      await crew.page.goto(`/abk/voyages/${voyageId}`);
      const crewOutbound = crew.page.getByRole('region', { name: 'Trip Berangkat' });
      await expect(
        crewOutbound.getByText('Data trip sudah terverifikasi dan tidak dapat diubah.'),
      ).toBeVisible();
      await expect(crewOutbound.getByRole('button', { name: 'Simpan laporan ABK' })).toHaveCount(0);
    } finally {
      await crew.close();
    }

    await page.goto(`/owner/voyages/${voyageId}`);
    const ownerOutbound = page.getByRole('region', { name: 'Berangkat' });
    await ownerOutbound.getByRole('button', { name: 'Buka kembali untuk perbaikan' }).click();
    await ownerOutbound
      .getByLabel('Alasan membuka kembali')
      .fill('Nominal BBM perlu dicocokkan ulang dengan nota.');
    await ownerOutbound.getByRole('button', { name: 'Buka kembali trip' }).click();

    await expect(page).toHaveURL(/saved=returned$/);
    await expect(
      page.getByText('Trip dikembalikan untuk diperbaiki Sopir atau ABK.'),
    ).toBeVisible();

    const returnedTrip = await prisma.trip.findUniqueOrThrow({
      where: { id: outboundTripId },
      select: {
        verificationStatus: true,
        verificationNotes: true,
        verifiedBy: {
          select: { username: true },
        },
      },
    });

    expect(returnedTrip.verificationStatus).toBe('dikembalikan');
    expect(returnedTrip.verificationNotes).toBe('Nominal BBM perlu dicocokkan ulang dengan nota.');
    expect(returnedTrip.verifiedBy?.username).toBe('owner1');

    const returnAudit = await prisma.auditLog.findFirst({
      where: {
        action: 'trip.return',
        entity: 'trip',
        entityId: outboundTripId,
      },
      select: { id: true, metadata: true },
    });
    expect(returnAudit).not.toBeNull();
    expect(returnAudit?.metadata).toEqual({
      notes: 'Nominal BBM perlu dicocokkan ulang dengan nota.',
    });

    const returningDriver = await openNewContextPage(browser, 'sopir1', 'sopir123', /\/sopir$/);

    try {
      await returningDriver.page.goto(`/sopir/voyages/${voyageId}`);
      const driverOutbound = returningDriver.page.getByRole('region', {
        name: 'Trip Berangkat',
      });
      await expect(
        driverOutbound.getByText(/Nominal BBM perlu dicocokkan ulang dengan nota/),
      ).toBeVisible();
      await driverOutbound.getByLabel('Jam berangkat aktual (WIB)').fill(`${dateValue}T06:15`);
      await driverOutbound.getByLabel('Jam tiba aktual (WIB)').fill(`${dateValue}T12:20`);
      await driverOutbound.getByRole('button', { name: 'Simpan laporan trip' }).click();
      await expect(returningDriver.page).toHaveURL(/saved=reported$/);
    } finally {
      await returningDriver.close();
    }

    const correctedTrip = await prisma.trip.findUniqueOrThrow({
      where: { id: outboundTripId },
      select: {
        verificationStatus: true,
        verificationNotes: true,
        verifiedAt: true,
        verifiedById: true,
        completenessStatus: true,
      },
    });

    expect(correctedTrip.verificationStatus).toBe('menunggu');
    expect(correctedTrip.verificationNotes).toBeNull();
    expect(correctedTrip.verifiedAt).toBeNull();
    expect(correctedTrip.verifiedById).toBeNull();
    expect(correctedTrip.completenessStatus).toBe('lengkap');

    await page.goto('/owner/verifications');
    await expect(
      page.locator(`a[href="/owner/voyages/${voyageId}#trip-${outboundTripId}"]`),
    ).toBeVisible();
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('owner mengembalikan trip lengkap dengan catatan wajib', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const { voyageId, tripIds } = await createCompleteVoyage(date);
    const outboundTripId = tripIds[0];

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto(`/owner/voyages/${voyageId}`);

    const outbound = page.getByRole('region', { name: 'Berangkat' });
    await outbound.getByRole('button', { name: 'Kembalikan dengan catatan' }).click();
    await outbound.getByRole('button', { name: 'Kembalikan trip' }).click();

    await expect(outbound.getByText('Catatan pengembalian minimal 3 karakter.')).toBeVisible();

    await outbound
      .getByLabel('Catatan untuk Sopir/ABK')
      .fill('Foto nota BBM kurang jelas, mohon unggah ulang.');
    await outbound.getByRole('button', { name: 'Kembalikan trip' }).click();

    await expect(page).toHaveURL(/saved=returned$/);
    await expect(
      page.getByText('Trip dikembalikan untuk diperbaiki Sopir atau ABK.'),
    ).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Berangkat' }).getByText('Dikembalikan untuk diperbaiki'),
    ).toBeVisible();
    await expect(
      page
        .getByRole('region', { name: 'Berangkat' })
        .getByText(/Foto nota BBM kurang jelas, mohon unggah ulang/),
    ).toBeVisible();

    const returnedTrip = await prisma.trip.findUniqueOrThrow({
      where: { id: outboundTripId },
      select: {
        verificationStatus: true,
        verificationNotes: true,
      },
    });

    expect(returnedTrip.verificationStatus).toBe('dikembalikan');
    expect(returnedTrip.verificationNotes).toBe('Foto nota BBM kurang jelas, mohon unggah ulang.');

    await page.goto('/owner/verifications');
    await expect(
      page.locator(`a[href="/owner/voyages/${voyageId}#trip-${outboundTripId}"]`),
    ).toHaveCount(0);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('laporan ABK yang sudah diisi langsung tampil di antrean Owner', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const { voyageId, tripIds } = await createCompleteVoyage(date);

    // Simulasikan ABK menyimpan lebih dulu; Sopir belum mengisi.
    await prisma.trip.updateMany({
      where: { voyageId },
      data: {
        actualDeparture: null,
        actualArrival: null,
        driverFilledById: null,
        driverFilledAt: null,
        completenessStatus: 'sebagian',
      },
    });

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto('/owner/verifications');

    await expect(page.getByText('Menunggu laporan Sopir').first()).toBeVisible();

    const queueLink = page.locator(`a[href="/owner/voyages/${voyageId}#trip-${tripIds[0]}"]`);
    await expect(queueLink).toBeVisible();
    await queueLink.click();

    const outbound = page.getByRole('region', { name: 'Berangkat' });
    await expect(
      outbound.getByText(/Menunggu laporan Sopir sebelum dapat diverifikasi/),
    ).toBeVisible();
    await expect(outbound.getByRole('button', { name: 'Verifikasi trip' })).toHaveCount(0);
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('role selain owner tidak dapat membuka antrean verifikasi', async ({ page }) => {
  await loginAs(page, 'abk1', 'abk123', /\/abk$/);
  await page.goto('/owner/verifications');
  await expect(page).toHaveURL(/\/abk$/);
});

test('owner membatalkan trip dengan alasan wajib dan pekerja tidak dapat mengubahnya', async ({
  page,
  browser,
}) => {
  const date = uniqueFutureDate();

  try {
    const { voyageId, tripIds } = await createCompleteVoyage(date);
    const outboundTripId = tripIds[0];
    const reason = 'Cuaca buruk, trip tidak diberangkatkan.';

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto(`/owner/voyages/${voyageId}`);

    const outbound = page.getByRole('region', { name: 'Berangkat' });
    await outbound.getByRole('button', { name: 'Batalkan trip' }).click();
    await outbound.getByRole('button', { name: 'Ya, batalkan trip' }).click();

    await expect(outbound.getByText('Alasan pembatalan minimal 5 karakter.')).toBeVisible();

    await outbound.getByLabel('Alasan pembatalan').fill(reason);
    await outbound.getByRole('button', { name: 'Ya, batalkan trip' }).click();

    await expect(page).toHaveURL(/saved=cancelled$/);
    await expect(
      page.getByText('Trip berhasil dibatalkan. Data yang sudah tercatat tetap tersimpan.'),
    ).toBeVisible();
    await expect(outbound.getByText('Trip dibatalkan', { exact: true })).toBeVisible();
    await expect(outbound.getByText(reason)).toBeVisible();

    const cancelledTrip = await prisma.trip.findUniqueOrThrow({
      where: { id: outboundTripId },
      select: {
        verificationStatus: true,
        cancellationReason: true,
        cancelledAt: true,
        cancelledBy: {
          select: { username: true },
        },
      },
    });

    expect(cancelledTrip.verificationStatus).toBe('dibatalkan');
    expect(cancelledTrip.cancellationReason).toBe(reason);
    expect(cancelledTrip.cancelledAt).not.toBeNull();
    expect(cancelledTrip.cancelledBy?.username).toBe('owner1');

    const cancelAudit = await prisma.auditLog.findFirst({
      where: {
        action: 'trip.cancel',
        entity: 'trip',
        entityId: outboundTripId,
      },
      select: { id: true, metadata: true },
    });
    expect(cancelAudit).not.toBeNull();
    expect(cancelAudit?.metadata).toEqual({ reason });

    await page.goto('/owner/verifications');
    await expect(
      page.locator(`a[href="/owner/voyages/${voyageId}#trip-${outboundTripId}"]`),
    ).toHaveCount(0);

    const driver = await openNewContextPage(browser, 'sopir1', 'sopir123', /\/sopir$/);

    try {
      await driver.page.goto(`/sopir/voyages/${voyageId}`);
      const driverOutbound = driver.page.getByRole('region', { name: 'Trip Berangkat' });
      await expect(driverOutbound.getByText(/Trip dibatalkan Owner/)).toBeVisible();
      await expect(driverOutbound.getByText(reason)).toBeVisible();
      await expect(driverOutbound.getByRole('button', { name: 'Simpan laporan trip' })).toHaveCount(
        0,
      );
    } finally {
      await driver.close();
    }

    const crew = await openNewContextPage(browser, 'abk1', 'abk123', /\/abk$/);

    try {
      await crew.page.goto(`/abk/voyages/${voyageId}`);
      const crewOutbound = crew.page.getByRole('region', { name: 'Trip Berangkat' });
      await expect(crewOutbound.getByText(/Trip dibatalkan Owner/)).toBeVisible();
      await expect(crewOutbound.getByText(reason)).toBeVisible();
      await expect(crewOutbound.getByRole('button', { name: 'Simpan laporan ABK' })).toHaveCount(0);
    } finally {
      await crew.close();
    }
  } finally {
    await cleanupVoyagesForDate(date);
  }
});

test('trip terverifikasi harus dibuka kembali sebelum dapat dibatalkan', async ({ page }) => {
  const date = uniqueFutureDate();

  try {
    const { voyageId, tripIds } = await createCompleteVoyage(date);
    const outboundTripId = tripIds[0];

    await prisma.trip.update({
      where: { id: outboundTripId },
      data: {
        verificationStatus: 'terverifikasi',
        verifiedAt: new Date(),
        verifiedById: (
          await prisma.user.findUniqueOrThrow({
            where: { username: 'owner1' },
            select: { id: true },
          })
        ).id,
      },
    });

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto(`/owner/voyages/${voyageId}`);

    const outbound = page.getByRole('region', { name: 'Berangkat' });
    await expect(outbound.getByRole('button', { name: 'Batalkan trip' })).toHaveCount(0);
    await expect(
      outbound.getByText(
        'Trip sudah terverifikasi. Buka kembali trip untuk perbaikan sebelum membatalkannya.',
      ),
    ).toBeVisible();

    const trip = await prisma.trip.findUniqueOrThrow({
      where: { id: outboundTripId },
      select: { verificationStatus: true },
    });
    expect(trip.verificationStatus).toBe('terverifikasi');
  } finally {
    await cleanupVoyagesForDate(date);
  }
});
