import { prisma } from '@/server/db';

export const dynamic = 'force-dynamic';

/**
 * Pemeriksaan kesehatan untuk pemantauan uptime. Endpoint ini tidak memaparkan
 * data operasional, hanya status koneksi database.
 */
export async function GET(): Promise<Response> {
  const checkedAt = new Date().toISOString();

  try {
    await prisma.$queryRaw`SELECT 1`;

    return Response.json(
      { status: 'ok', database: 'ok', checkedAt },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return Response.json(
      { status: 'error', database: 'unreachable', checkedAt },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
