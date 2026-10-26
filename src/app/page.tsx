import { Database, Ship, ShieldCheck } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const modules = [
  {
    icon: Ship,
    title: 'Operasional',
    description: 'Pelayaran, penugasan kapal, sopir, dan ABK.',
  },
  {
    icon: Database,
    title: 'Biaya & laporan',
    description: 'BBM, pengeluaran, verifikasi, dan laporan keuangan.',
  },
  {
    icon: ShieldCheck,
    title: 'Akses terbatas',
    description: 'Owner, sopir, dan ABK dengan hak akses masing-masing.',
  },
];

export default function Home() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-12">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <Badge variant="secondary" className="w-fit">
            Fase 0 — Fondasi
          </Badge>
          <CardTitle className="text-2xl">Sistem Manajemen Internal Speedboat</CardTitle>
          <CardDescription>Makarti Jaya — Palembang</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Fondasi proyek sudah siap. Modul login, pelayaran, trip, pengeluaran, verifikasi,
            perawatan, laporan, dan prediksi akan dibangun pada fase berikutnya.
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {modules.map(({ icon: Icon, title, description }) => (
              <div key={title} className="rounded-lg border bg-muted/60 p-4">
                <Icon className="mb-3 size-5 text-primary" aria-hidden="true" />
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            Sistem ini bukan platform e-tiket. Pemesanan dan pembayaran oleh penumpang tidak
            termasuk dalam ruang lingkup.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
