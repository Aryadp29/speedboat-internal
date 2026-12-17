'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

import { SAVED_MESSAGES } from '@/components/shared/form-feedback';
import { cn } from '@/lib/utils';

function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}

type ToastTone = 'success' | 'warning' | 'destructive' | 'info';

interface ToastMeta {
  title: string;
  tone: ToastTone;
}

const TOAST_META: Record<string, ToastMeta> = {
  created: { title: 'Data ditambahkan', tone: 'success' },
  updated: { title: 'Perubahan disimpan', tone: 'success' },
  assigned: { title: 'Penugasan disimpan', tone: 'success' },
  reported: { title: 'Laporan terkirim', tone: 'success' },
  crew_report: { title: 'Laporan ABK tersimpan', tone: 'success' },
  expense_added: { title: 'Pengeluaran ditambahkan', tone: 'success' },
  expense_voided: { title: 'Pengeluaran dibatalkan', tone: 'warning' },
  verified: { title: 'Berhasil terverifikasi', tone: 'success' },
  returned: { title: 'Trip dikembalikan', tone: 'warning' },
  cancelled: { title: 'Trip dibatalkan', tone: 'destructive' },
  maintenance_created: { title: 'Perawatan ditambahkan', tone: 'success' },
  maintenance_updated: { title: 'Perawatan diperbarui', tone: 'success' },
};

const TONE_CLASSES: Record<ToastTone, { card: string; icon: string; bar: string }> = {
  success: {
    card: 'border-success/30',
    icon: 'bg-success/12 text-success ring-success/20',
    bar: 'bg-success',
  },
  warning: {
    card: 'border-warning/40',
    icon: 'bg-warning/15 text-warning ring-warning/25',
    bar: 'bg-warning',
  },
  destructive: {
    card: 'border-destructive/30',
    icon: 'bg-destructive/10 text-destructive ring-destructive/20',
    bar: 'bg-destructive',
  },
  info: {
    card: 'border-primary/25',
    icon: 'bg-primary/10 text-primary ring-primary/20',
    bar: 'bg-primary',
  },
};

const DISMISS_AFTER_MS = 8000;
const EXIT_MS = 220;

/**
 * Floating success/notice toast for `?saved=...` redirects.
 * Auto-dismisses, can be closed manually, and slides in from the bottom.
 */
export function SavedToast({ saved }: { saved?: string }) {
  const message = saved ? SAVED_MESSAGES[saved] : undefined;
  const meta = saved ? TOAST_META[saved] : undefined;
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const isClient = useIsClient();

  useEffect(() => {
    if (!message) {
      return;
    }

    const leaveTimer = window.setTimeout(() => setLeaving(true), DISMISS_AFTER_MS);
    const hideTimer = window.setTimeout(() => setVisible(false), DISMISS_AFTER_MS + EXIT_MS);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, [message]);

  if (!message || !visible || !isClient) {
    return null;
  }

  const tone = meta?.tone ?? 'success';
  const title = meta?.title ?? 'Berhasil';
  const classes = TONE_CLASSES[tone];
  const Icon = tone === 'destructive' ? AlertTriangle : tone === 'warning' ? Info : CheckCircle2;

  const dismiss = () => {
    setLeaving(true);
    window.setTimeout(() => setVisible(false), EXIT_MS);
  };

  return createPortal(
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-end sm:inset-x-auto sm:right-6 sm:bottom-6">
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border bg-card/95 p-4 pr-11 shadow-xl backdrop-blur-xl',
          leaving ? 'animate-toast-out' : 'animate-toast-in',
          classes.card,
        )}
      >
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
            classes.icon,
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tracking-tight text-foreground">{title}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{message}</p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Tutup notifikasi"
          className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-x-0 bottom-0 h-1 origin-left animate-toast-progress',
            classes.bar,
          )}
        />
      </div>
    </div>,
    document.body,
  );
}
