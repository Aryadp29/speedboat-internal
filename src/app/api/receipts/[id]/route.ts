import { getReceiptExpenseById } from '@/features/expenses/queries';
import { readStoredReceipt } from '@/features/expenses/receipts';
import { getCurrentUser } from '@/server/auth/guard';

function notFoundResponse(): Response {
  return new Response('Nota tidak ditemukan.', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'private, no-store',
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const user = await getCurrentUser();

  if (!user) {
    return notFoundResponse();
  }

  const { id } = await params;
  const expense = await getReceiptExpenseById(id);

  if (!expense?.receiptPhotoPath) {
    return notFoundResponse();
  }

  const voyage = expense.trip.voyage;
  const canView =
    user.role === 'owner' ||
    (user.role === 'sopir' && voyage.driverId === user.id) ||
    (user.role === 'abk' && voyage.crew.some((member) => member.userId === user.id));

  if (!canView) {
    return notFoundResponse();
  }

  const receipt = await readStoredReceipt(expense.receiptPhotoPath);

  if (!receipt) {
    return notFoundResponse();
  }

  const extension =
    expense.receiptPhotoPath
      .split('.')
      .pop()
      ?.replace(/[^a-zA-Z0-9]/g, '') || 'bin';
  const headers = new Headers({
    'Content-Type': receipt.contentType,
    'Content-Length': String(receipt.bytes.byteLength),
    'Content-Disposition': `inline; filename="nota-${expense.id}.${extension}"`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Referrer-Policy': 'no-referrer',
  });

  if (receipt.contentType === 'image/svg+xml') {
    headers.set(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    );
  }

  return new Response(new Blob([new Uint8Array(receipt.bytes)], { type: receipt.contentType }), {
    status: 200,
    headers,
  });
}
