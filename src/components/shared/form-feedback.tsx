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

export function SavedBanner({ saved }: { saved?: string }) {
  if (saved !== 'created' && saved !== 'updated') {
    return null;
  }

  return (
    <div
      role="status"
      className="flex gap-2 rounded-lg border border-success/20 bg-success/10 px-3 py-2.5 text-sm text-success"
    >
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        {saved === 'created' ? 'Data berhasil ditambahkan.' : 'Perubahan berhasil disimpan.'}
      </span>
    </div>
  );
}
