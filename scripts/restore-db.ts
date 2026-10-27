import 'dotenv/config';

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const USAGE = `Pemakaian: npm run db:restore -- <berkas.dump> [--dry-run]

Memulihkan database dari dump format custom. Tindakan ini MENGHAPUS objek
database saat ini lalu membuatnya ulang dari dump. Hentikan aplikasi dan buat
backup terbaru sebelum menjalankan perintah ini.

Konfirmasi wajib: set CONFIRM_RESTORE=yes.

Variabel lingkungan:
  DATABASE_URL      database tujuan (wajib)
  PG_BIN_DIR        folder berisi pg_restore bila tidak ada di PATH
  CONFIRM_RESTORE   harus bernilai "yes"

Contoh PowerShell:
  $env:CONFIRM_RESTORE = "yes"
  npm run db:restore -- backups/speedboat-20261027_083000.dump`;

function fail(message: string): never {
  console.error(`\n${message}\n`);
  process.exit(1);
}

function pgExecutable(name: string): string {
  const binDir = process.env.PG_BIN_DIR;

  if (!binDir) {
    return name;
  }

  return path.join(binDir, process.platform === 'win32' ? `${name}.exe` : name);
}

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}

const dryRun = args.includes('--dry-run');
const fileArgument = args.find((argument) => !argument.startsWith('-'));

if (!fileArgument) {
  console.error(USAGE);
  process.exit(1);
}

const rawDatabaseUrl = process.env.DATABASE_URL;

if (!rawDatabaseUrl) {
  fail('DATABASE_URL belum diisi.');
}

const databaseUrl = new URL(rawDatabaseUrl);
const databaseName = decodeURIComponent(databaseUrl.pathname.replace(/^\//, ''));
const dumpFile = path.resolve(fileArgument);

if (!databaseName) {
  fail('DATABASE_URL harus menyertakan nama database.');
}

if (!existsSync(dumpFile)) {
  fail(`Berkas dump tidak ditemukan: ${dumpFile}`);
}

const executable = pgExecutable('pg_restore');
const restoreArgs = [
  '--clean',
  '--if-exists',
  '--single-transaction',
  '--no-owner',
  '--no-privileges',
  '--host',
  databaseUrl.hostname,
  '--port',
  databaseUrl.port || '5432',
  '--username',
  decodeURIComponent(databaseUrl.username),
  '--dbname',
  databaseName,
  dumpFile,
];

if (dryRun) {
  console.log('Perintah restore:');
  console.log([executable, ...restoreArgs].join(' '));
  process.exit(0);
}

if (process.env.CONFIRM_RESTORE !== 'yes') {
  fail(
    'Restore dibatalkan. Set CONFIRM_RESTORE=yes setelah memastikan aplikasi berhenti dan backup terbaru tersedia.',
  );
}

console.log(`Memulihkan database "${databaseName}" dari ${dumpFile}...`);
console.log('Objek database saat ini akan diganti.');

const result = spawnSync(executable, restoreArgs, {
  stdio: 'inherit',
  env: { ...process.env, PGPASSWORD: decodeURIComponent(databaseUrl.password) },
});

if (result.error) {
  if ((result.error as NodeJS.ErrnoException).code === 'ENOENT') {
    fail(
      'pg_restore tidak ditemukan. Pasang PostgreSQL client tools 16 dan pastikan pg_restore ada di PATH, atau set PG_BIN_DIR.',
    );
  }

  fail(`Restore gagal: ${result.error.message}`);
}

if (result.status !== 0) {
  fail(`pg_restore berhenti dengan kode ${result.status ?? 'tidak diketahui'}.`);
}

console.log('Restore selesai. Periksa jumlah data, lalu jalankan smoke test aplikasi.');
