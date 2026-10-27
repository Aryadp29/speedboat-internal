import 'dotenv/config';

import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const USAGE = `Pemakaian: npm run db:backup [-- --dry-run]

Membuat dump PostgreSQL format custom ke folder BACKUP_DIR (default ./backups).

Variabel lingkungan:
  DATABASE_URL   koneksi database yang akan di-dump (wajib)
  BACKUP_DIR     folder tujuan (default ./backups)
  PG_BIN_DIR     folder berisi pg_dump bila tidak ada di PATH

Prasyarat: pg_dump dari PostgreSQL 16 harus terpasang (client tools).`;

function fail(message: string): never {
  console.error(`\n${message}\n`);
  process.exit(1);
}

function formatTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, 19);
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
const rawDatabaseUrl = process.env.DATABASE_URL;

if (!rawDatabaseUrl) {
  fail('DATABASE_URL belum diisi. Salin .env.example menjadi .env terlebih dahulu.');
}

const databaseUrl = new URL(rawDatabaseUrl);
const databaseName = decodeURIComponent(databaseUrl.pathname.replace(/^\//, ''));

if (!databaseName) {
  fail('DATABASE_URL harus menyertakan nama database.');
}

const outputDir = path.resolve(process.env.BACKUP_DIR ?? './backups');
const target = path.join(outputDir, `speedboat-${formatTimestamp(new Date())}.dump`);
const executable = pgExecutable('pg_dump');
const connectionArgs = [
  '--host',
  databaseUrl.hostname,
  '--port',
  databaseUrl.port || '5432',
  '--username',
  decodeURIComponent(databaseUrl.username),
  '--dbname',
  databaseName,
];
const dumpArgs = [
  '--format=custom',
  '--no-owner',
  '--no-privileges',
  `--file=${target}`,
  ...connectionArgs,
];

if (dryRun) {
  console.log('Perintah backup:');
  console.log([executable, ...dumpArgs].join(' '));
  console.log(`\nFile tujuan: ${target}`);
  process.exit(0);
}

mkdirSync(outputDir, { recursive: true });

console.log(`Membuat backup database "${databaseName}"...`);

const result = spawnSync(executable, dumpArgs, {
  stdio: 'inherit',
  env: { ...process.env, PGPASSWORD: decodeURIComponent(databaseUrl.password) },
});

if (result.error) {
  if ((result.error as NodeJS.ErrnoException).code === 'ENOENT') {
    fail(
      'pg_dump tidak ditemukan. Pasang PostgreSQL client tools 16 dan pastikan pg_dump ada di PATH, atau set PG_BIN_DIR.',
    );
  }

  fail(`Backup gagal: ${result.error.message}`);
}

if (result.status !== 0) {
  fail(`pg_dump berhenti dengan kode ${result.status ?? 'tidak diketahui'}.`);
}

console.log(`Backup selesai: ${target}`);
console.log('Simpan salinan di lokasi terpisah dan terenkripsi; jangan commit folder backups/.');
