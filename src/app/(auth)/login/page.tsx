import type { Metadata } from 'next';

import { Anchor, CheckCircle2, ShieldCheck, Ship, Sparkles } from 'lucide-react';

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
    <main className="mesh-backdrop grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <section className="hero-gradient relative hidden overflow-hidden px-10 py-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        {/* Decorative grid */}
        <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />

        {/* Floating orbs */}
        <div
          className="animate-float absolute -top-24 -right-24 size-80 rounded-full border-[40px] border-white/10"
          aria-hidden="true"
        />
        <div
          className="animate-float-delayed absolute -bottom-32 -left-24 size-96 rounded-full bg-sky-300/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="animate-float absolute top-1/3 right-1/4 size-24 rounded-full bg-white/5 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
              <Ship className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold">Speedboat Makarti Jaya</p>
              <p className="text-xs text-primary-foreground/70">Sistem manajemen internal</p>
            </div>
          </div>

          <div className="mt-20 max-w-md">
            <Badge className="mb-5 border-white/15 bg-white/10 text-primary-foreground">
              <Sparkles className="size-3" aria-hidden="true" />
              Operasional maritim terpadu
            </Badge>
            <p className="text-4xl leading-[1.15] font-semibold tracking-tight">
              Operasional kapal yang rapi,{' '}
              <span className="text-sky-200">dari dermaga sampai laporan.</span>
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80">
              Catat pelayaran, penumpang, BBM, dan pengeluaran dalam satu alur kerja. Owner
              memverifikasi, lalu data dikunci.
            </p>

            <ul className="mt-8 space-y-3 text-sm">
              {highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <CheckCircle2 className="size-3.5 text-sky-200" aria-hidden="true" />
                  </span>
                  <span className="text-primary-foreground/90">{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-primary-foreground/55">
          <Anchor className="size-3.5" aria-hidden="true" />
          Akses khusus staf. Bukan platform pemesanan atau e-tiket penumpang.
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="animate-enter w-full max-w-sm">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <AppLogo className="shadow-lg shadow-primary/25 ring-1 ring-primary/20" />
            <div>
              <p className="text-sm font-semibold">Speedboat Makarti Jaya</p>
              <p className="text-xs text-muted-foreground">Sistem manajemen internal</p>
            </div>
          </div>

          <Card className="border border-border/60 bg-card/85 shadow-xl backdrop-blur-xl">
            <CardHeader>
              <Badge variant="secondary" className="w-fit">
                <ShieldCheck className="size-3" aria-hidden="true" />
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
