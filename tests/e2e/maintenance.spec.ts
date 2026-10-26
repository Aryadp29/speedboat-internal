import { randomInt } from 'node:crypto';

import 'dotenv/config';

import { PrismaClient } from '@prisma/client';
import { expect, test, type Page } from '@playwright/test';

import { addDays, formatDateOnly, getWibDateOnly } from '../../src/lib/date';

const prisma = new PrismaClient();
const TEST_SERVICE_PREFIX = 'E2E Perawatan ';
const ISSUE_TEXT = 'Mesin kanan bergetar saat kecepatan tinggi.';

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

async function createVoyageWithIssue(date: Date) {
  const [vessel, schedules] = await Promise.all([
    prisma.vessel.findFirstOrThrow({
      where: { status: 'aktif' },
      orderBy: { name: 'asc' },
      select: { id: true },
    }),
    prisma.schedule.findMany({
      where: { voyageNumber: 1 },
      orderBy: { departureTime: 'asc' },
      select: { id: true, direction: true },
    }),
  ]);

  const voyage = await prisma.voyage.create({
    data: {
      date,
      voyageNumber: 1,
      vesselId: vessel.id,
      trips: {
        create: schedules.map((schedule) => ({
          scheduleId: schedule.id,
          date,
        })),
      },
    },
    select: { id: true },
  });

  const outbound = await prisma.trip.findFirstOrThrow({
    where: {
      voyageId: voyage.id,
      schedule: { direction: 'berangkat' },
    },
    select: { id: true },
  });

  await prisma.trip.update({
    where: { id: outbound.id },
    data: { issueNotes: ISSUE_TEXT },
  });

  return {
    voyageId: voyage.id,
    tripId: outbound.id,
    vesselId: vessel.id,
  };
}

async function deleteMaintenanceRecords(ids: string[]): Promise<void> {
  if (ids.length === 0) {
    return;
  }

  await prisma.auditLog.deleteMany({
    where: {
      entity: 'maintenance',
      entityId: { in: ids },
    },
  });

  await prisma.maintenanceRecord.deleteMany({
    where: { id: { in: ids } },
  });
}

async function cleanupVoyage(date: Date): Promise<void> {
  const voyages = await prisma.voyage.findMany({
    where: { date },
    select: {
      id: true,
      trips: {
        select: { id: true },
      },
    },
  });

  const voyageIds = voyages.map((voyage) => voyage.id);
  const tripIds = voyages.flatMap((voyage) => voyage.trips.map((trip) => trip.id));
  const maintenance = await prisma.maintenanceRecord.findMany({
    where: {
      OR: [{ sourceTripId: { in: tripIds } }, { serviceType: { startsWith: TEST_SERVICE_PREFIX } }],
    },
    select: { id: true },
  });

  await deleteMaintenanceRecords(maintenance.map((record) => record.id));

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

async function cleanupMaintenanceByServiceType(): Promise<void> {
  const records = await prisma.maintenanceRecord.findMany({
    where: {
      serviceType: { startsWith: TEST_SERVICE_PREFIX },
    },
    select: { id: true },
  });

  await deleteMaintenanceRecords(records.map((record) => record.id));
}

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('owner mencatat perawatan dari kendala trip lalu mengubahnya', async ({ page }) => {
  const date = uniquePastDate();
  const dateValue = formatDateOnly(date);
  const serviceType = `${TEST_SERVICE_PREFIX}${randomInt(100_000, 999_999)}`;

  try {
    const { voyageId, tripId, vesselId } = await createVoyageWithIssue(date);

    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto(`/owner/voyages/${voyageId}`);

    const outbound = page.getByRole('region', { name: 'Berangkat' });
    await expect(outbound.getByText(ISSUE_TEXT)).toBeVisible();
    await outbound.getByRole('link', { name: 'Catat perawatan' }).click();

    await expect(page).toHaveURL(/\/owner\/maintenance\/new\?/);
    await expect(page.getByRole('heading', { name: 'Tambah Perawatan' })).toBeVisible();
    await expect(page.getByText('Terkait trip')).toBeVisible();
    await expect(page.getByLabel('Kapal')).toHaveValue(vesselId);
    await expect(page.getByLabel('Tanggal perawatan')).toHaveValue(dateValue);
    await expect(page.getByLabel('Keterangan (opsional)')).toHaveValue(ISSUE_TEXT);

    await page.getByLabel('Jenis perawatan').fill(serviceType);
    await page.getByLabel('Biaya (Rp)').fill('875000');
    await page
      .getByLabel('Keterangan (opsional)')
      .fill('Bearing mesin kanan diganti dan mesin diuji kembali.');
    await page.getByRole('button', { name: 'Simpan perawatan' }).click();

    await expect(page).toHaveURL(/\/owner\/maintenance\?saved=maintenance_created$/);
    await expect(page.getByText('Catatan perawatan berhasil ditambahkan.')).toBeVisible();

    const created = await prisma.maintenanceRecord.findFirstOrThrow({
      where: { sourceTripId: tripId, serviceType },
      select: {
        id: true,
        vesselId: true,
        date: true,
        cost: true,
        description: true,
      },
    });

    expect(created.vesselId).toBe(vesselId);
    expect(created.date.getTime()).toBe(date.getTime());
    expect(created.cost).toBe(875_000);
    expect(created.description).toBe('Bearing mesin kanan diganti dan mesin diuji kembali.');

    const createAudit = await prisma.auditLog.findFirst({
      where: {
        action: 'maintenance.create',
        entity: 'maintenance',
        entityId: created.id,
      },
      select: { id: true },
    });
    expect(createAudit).not.toBeNull();

    const createdRow = page.getByRole('row', { name: new RegExp(serviceType) });
    await expect(createdRow).toBeVisible();
    await expect(createdRow.getByText('Rp 875.000')).toBeVisible();

    await page.goto(`/owner/voyages/${voyageId}`);
    const linkedOutbound = page.getByRole('region', { name: 'Berangkat' });
    await expect(linkedOutbound.getByText('Perawatan terkait')).toBeVisible();
    await expect(linkedOutbound.getByText(serviceType)).toBeVisible();
    await expect(linkedOutbound.getByText('Rp 875.000')).toBeVisible();
    await linkedOutbound.getByRole('link', { name: 'Ubah' }).click();

    await expect(page.getByRole('heading', { name: 'Ubah Perawatan' })).toBeVisible();
    await expect(page.getByLabel('Jenis perawatan')).toHaveValue(serviceType);
    await expect(page.getByLabel('Biaya (Rp)')).toHaveValue('875000');
    await expect(page.getByText('Terkait trip')).toBeVisible();

    await page.getByLabel('Biaya (Rp)').fill('900000');
    await page
      .getByLabel('Keterangan (opsional)')
      .fill('Bearing mesin kanan diganti dan mesin diuji kembali.');
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();

    await expect(page).toHaveURL(/\/owner\/maintenance\?saved=maintenance_updated$/);
    await expect(page.getByText('Perubahan catatan perawatan berhasil disimpan.')).toBeVisible();

    const updated = await prisma.maintenanceRecord.findUniqueOrThrow({
      where: { id: created.id },
      select: {
        cost: true,
        description: true,
        sourceTripId: true,
      },
    });

    expect(updated.cost).toBe(900_000);
    expect(updated.description).toBe('Bearing mesin kanan diganti dan mesin diuji kembali.');
    expect(updated.sourceTripId).toBe(tripId);

    const updateAudit = await prisma.auditLog.findFirst({
      where: {
        action: 'maintenance.update',
        entity: 'maintenance',
        entityId: created.id,
      },
      select: { id: true },
    });
    expect(updateAudit).not.toBeNull();

    await page.goto(`/owner/maintenance?vesselId=${vesselId}&from=${dateValue}&to=${dateValue}`);
    await expect(page.getByRole('heading', { name: 'Perawatan', exact: true })).toBeVisible();
    await expect(page.getByText('1 catatan ditampilkan, terbaru lebih dahulu.')).toBeVisible();
    const filteredRow = page.getByRole('row', { name: new RegExp(serviceType) });
    await expect(filteredRow).toBeVisible();
    await expect(filteredRow.getByText('Rp 900.000')).toBeVisible();
  } finally {
    await cleanupVoyage(date);
  }
});

test('perawatan menolak tanggal di masa depan', async ({ page }) => {
  const serviceType = `${TEST_SERVICE_PREFIX}Masa depan ${randomInt(100_000, 999_999)}`;
  const futureDateValue = formatDateOnly(addDays(getWibDateOnly(), 5));

  try {
    await loginAs(page, 'owner1', 'owner123', /\/owner$/);
    await page.goto('/owner/maintenance/new');

    await page.getByLabel('Tanggal perawatan').fill(futureDateValue);
    await page.getByLabel('Jenis perawatan').fill(serviceType);
    await page.getByLabel('Biaya (Rp)').fill('100000');
    await page.getByRole('button', { name: 'Simpan perawatan' }).click();

    await expect(page.getByText('Tanggal perawatan tidak boleh di masa depan.')).toBeVisible();
    await expect(page).toHaveURL(/\/owner\/maintenance\/new$/);

    const count = await prisma.maintenanceRecord.count({
      where: { serviceType },
    });
    expect(count).toBe(0);
  } finally {
    await cleanupMaintenanceByServiceType();
  }
});

test('role selain owner tidak dapat membuka halaman perawatan', async ({ page }) => {
  await loginAs(page, 'abk1', 'abk123', /\/abk$/);
  await page.goto('/owner/maintenance');
  await expect(page).toHaveURL(/\/abk$/);
});
