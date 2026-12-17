import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { PrismaClient } from '@prisma/client';

import { isDatabaseReceiptStorage } from '../src/features/expenses/receipt-rules';

export const DUMMY_RECEIPT_FILENAME = 'dummy-receipt.svg';

function getUploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR ?? './storage/receipts');
}

export async function ensureDummyReceiptFile(prisma: PrismaClient): Promise<string> {
  const uploadDir = getUploadDir();
  await mkdir(uploadDir, { recursive: true });

  const receipt = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <rect width="600" height="800" fill="#fffdf5"/>
  <rect x="32" y="32" width="536" height="736" rx="12" fill="none" stroke="#1e3a5f" stroke-width="2"/>
  <text x="300" y="100" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="bold" fill="#1e3a5f">NOTA DUMMY</text>
  <text x="300" y="140" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#475569">Speedboat Makarti Jaya</text>
  <line x1="70" y1="180" x2="530" y2="180" stroke="#94a3b8" stroke-dasharray="8 6"/>
  <text x="70" y="240" font-family="Arial, sans-serif" font-size="18" fill="#334155">Berkas ini hanya untuk data contoh.</text>
  <text x="70" y="280" font-family="Arial, sans-serif" font-size="18" fill="#334155">Tidak digunakan sebagai bukti transaksi.</text>
  <text x="70" y="360" font-family="Arial, sans-serif" font-size="18" fill="#334155">Jenis: Pembelian BBM</text>
  <text x="70" y="400" font-family="Arial, sans-serif" font-size="18" fill="#334155">Nominal: Rp 450.000</text>
  <text x="70" y="440" font-family="Arial, sans-serif" font-size="18" fill="#334155">Tanggal: contoh</text>
  <line x1="70" y1="510" x2="530" y2="510" stroke="#94a3b8" stroke-dasharray="8 6"/>
  <text x="300" y="570" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#64748b">Dihasilkan oleh seed data dummy</text>
  <text x="300" y="600" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#64748b">Hapus dengan npm run db:clean:dummy</text>
</svg>
`;

  await writeFile(path.join(uploadDir, DUMMY_RECEIPT_FILENAME), receipt, 'utf8');

  if (isDatabaseReceiptStorage()) {
    const bytes = new TextEncoder().encode(receipt);

    await prisma.receiptFile.upsert({
      where: { filename: DUMMY_RECEIPT_FILENAME },
      create: {
        filename: DUMMY_RECEIPT_FILENAME,
        contentType: 'image/svg+xml',
        size: bytes.byteLength,
        bytes,
      },
      update: {
        contentType: 'image/svg+xml',
        size: bytes.byteLength,
        bytes,
      },
    });
  }

  return DUMMY_RECEIPT_FILENAME;
}

export async function removeDummyReceiptFile(prisma: PrismaClient): Promise<void> {
  await unlink(path.join(getUploadDir(), DUMMY_RECEIPT_FILENAME)).catch(() => undefined);

  if (isDatabaseReceiptStorage()) {
    await prisma.receiptFile
      .deleteMany({ where: { filename: DUMMY_RECEIPT_FILENAME } })
      .catch(() => undefined);
  }
}

export interface DummyDeleteCounts {
  expenses: number;
  revenues: number;
  maintenanceRecords: number;
  predictions: number;
  trips: number;
  voyageCrew: number;
  voyages: number;
}

export async function deleteDummyData(prisma: PrismaClient): Promise<DummyDeleteCounts> {
  const [dummyTrips, dummyVoyages] = await Promise.all([
    prisma.trip.findMany({
      where: { isDummy: true },
      select: { id: true },
    }),
    prisma.voyage.findMany({
      where: { isDummy: true },
      select: { id: true },
    }),
  ]);
  const dummyTripIds = dummyTrips.map((trip) => trip.id);
  const dummyVoyageIds = dummyVoyages.map((voyage) => voyage.id);

  const [realExpenses, realRevenues, realMaintenance, realTrips, realCrew] = await Promise.all([
    dummyTripIds.length > 0
      ? prisma.expense.count({ where: { tripId: { in: dummyTripIds }, isDummy: false } })
      : 0,
    dummyTripIds.length > 0
      ? prisma.revenue.count({ where: { tripId: { in: dummyTripIds }, isDummy: false } })
      : 0,
    dummyTripIds.length > 0
      ? prisma.maintenanceRecord.count({
          where: { sourceTripId: { in: dummyTripIds }, isDummy: false },
        })
      : 0,
    dummyVoyageIds.length > 0
      ? prisma.trip.count({ where: { voyageId: { in: dummyVoyageIds }, isDummy: false } })
      : 0,
    dummyVoyageIds.length > 0
      ? prisma.voyageCrew.count({
          where: { voyageId: { in: dummyVoyageIds }, isDummy: false },
        })
      : 0,
  ]);

  if (realExpenses + realRevenues + realMaintenance + realTrips + realCrew > 0) {
    throw new Error(
      'Data non-dummy masih terhubung ke trip/pelayaran dummy. Hapus dummy dibatalkan agar data asli tidak ikut terhapus.',
    );
  }

  const [expenses, revenues, maintenanceRecords, predictions, trips, voyageCrew, voyages] =
    await prisma.$transaction([
      prisma.expense.deleteMany({ where: { isDummy: true } }),
      prisma.revenue.deleteMany({ where: { isDummy: true } }),
      prisma.maintenanceRecord.deleteMany({ where: { isDummy: true } }),
      prisma.prediction.deleteMany({ where: { isDummy: true } }),
      prisma.trip.deleteMany({ where: { isDummy: true } }),
      prisma.voyageCrew.deleteMany({ where: { isDummy: true } }),
      prisma.voyage.deleteMany({ where: { isDummy: true } }),
    ]);

  await removeDummyReceiptFile(prisma);

  return {
    expenses: expenses.count,
    revenues: revenues.count,
    maintenanceRecords: maintenanceRecords.count,
    predictions: predictions.count,
    trips: trips.count,
    voyageCrew: voyageCrew.count,
    voyages: voyages.count,
  };
}
