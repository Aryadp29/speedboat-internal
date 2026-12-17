import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function FormError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="text-xs text-destructive">
      {message}
    </p>
  );
}

export const SAVED_MESSAGES: Record<string, string> = {
  created: 'Data berhasil ditambahkan.',
  updated: 'Perubahan berhasil disimpan.',
  assigned: 'Penugasan pelayaran berhasil disimpan.',
  reported: 'Laporan trip berhasil disimpan.',
  crew_report: 'Laporan ABK berhasil disimpan.',
  expense_added: 'Pengeluaran berhasil ditambahkan.',
  expense_voided: 'Pengeluaran dibatalkan. Riwayatnya tetap tersimpan.',
  verified: 'Trip berhasil diverifikasi dan data telah dikunci.',
  returned: 'Trip dikembalikan untuk diperbaiki Sopir atau ABK.',
  cancelled: 'Trip berhasil dibatalkan. Data yang sudah tercatat tetap tersimpan.',
  maintenance_created: 'Catatan perawatan berhasil ditambahkan.',
  maintenance_updated: 'Perubahan catatan perawatan berhasil disimpan.',
};

export function SavedBanner({ saved }: { saved?: string }) {
  const message = saved ? SAVED_MESSAGES[saved] : undefined;

  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex gap-2 rounded-lg border border-success/20 bg-success/10 px-3 py-2.5 text-sm text-success"
    >
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
