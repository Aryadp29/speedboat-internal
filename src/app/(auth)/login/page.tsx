import type { Metadata } from 'next';

import { CheckCircle2, Ship } from 'lucide-react';

import { AppLogo } from '@/components/shared/app-logo';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from '@/features/auth/components/login-form';
import { requireGuest } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Masuk',
};

const highlights = [
  'Akses sesuai peran Owner, Sopir, dan ABK',
  'Pencatatan pelayaran dan biaya dalam satu alur',
  'Verifikasi owner sebelum data dikunci',
];

export default async function LoginPage() {
  await requireGuest();

  return (
    <main className="grid min-h-svh bg-muted/40 lg:grid-cols-[1.15fr_1fr]">
      <section className="relative hidden overflow-hidden bg-primary px-10 py-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute -top-24 -right-24 size-80 rounded-full border-[40px] border-primary-foreground/10"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -left-20 size-96 rounded-full bg-primary-foreground/5 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-foreground/15">
              <Ship className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold">Speedboat Makarti Jaya</p>
              <p className="text-xs text-primary-foreground/70">Sistem manajemen internal</p>
            </div>
          </div>

          <p className="mt-20 max-w-md text-4xl leading-tight font-semibold tracking-tight">
            Operasional kapal yang rapi, dari dermaga sampai laporan.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80">
            Catat pelayaran, penumpang, BBM, dan pengeluaran dalam satu alur kerja. Owner
            memverifikasi, lalu data dikunci.
          </p>

          <ul className="mt-8 space-y-3 text-sm">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-primary-foreground/80"
                  aria-hidden="true"
                />
                <span className="text-primary-foreground/90">{highlight}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/60">
          Akses khusus staf. Bukan platform pemesanan atau e-tiket penumpang.
        </p>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <AppLogo />
            <div>
              <p className="text-sm font-semibold">Speedboat Makarti Jaya</p>
              <p className="text-xs text-muted-foreground">Sistem manajemen internal</p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <Badge variant="secondary" className="w-fit">
                Akses staf
              </Badge>
              <CardTitle role="heading" aria-level={1} className="text-2xl">
                Masuk ke akun
              </CardTitle>
              <CardDescription>Gunakan akun yang diberikan oleh owner.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm />
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
            Lupa atau belum punya akun? Hubungi owner untuk bantuan akses.
          </p>
        </div>
      </section>
    </main>
  );
}
