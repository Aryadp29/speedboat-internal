import 'dotenv/config';

import { existsSync } from 'node:fs';
import path from 'node:path';

import EmbeddedPostgres from 'embedded-postgres';

const databaseUrl = new URL(
  process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/speedboat_internal?schema=public',
);

const databaseDir = path.resolve(process.env.LOCAL_DB_DIR ?? '.pgdata');
const port = Number(databaseUrl.port || 5432);
const user = decodeURIComponent(databaseUrl.username || 'postgres');
const password = decodeURIComponent(databaseUrl.password || 'postgres');
const databaseName = decodeURIComponent(databaseUrl.pathname.replace(/^\//, ''));

if (!databaseName) {
  throw new Error('DATABASE_URL harus menyertakan nama database');
}

const pg = new EmbeddedPostgres({
  databaseDir,
  port,
  user,
  password,
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  postgresFlags: ['-c', 'timezone=Asia/Jakarta'],
  onLog: (message) => process.stdout.write(message),
  onError: (error) => console.error(error),
});

async function ensureDatabase() {
  const client = pg.getPgClient('postgres');

  try {
    await client.connect();
    const result = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [
      databaseName,
    ]);

    if (result.rowCount === 0) {
      await pg.createDatabase(databaseName);
      console.log(`Database "${databaseName}" dibuat.`);
    }
  } finally {
    await client.end().catch(() => undefined);
  }
}

async function main() {
  if (!existsSync(path.join(databaseDir, 'PG_VERSION'))) {
    console.log(`Menyiapkan cluster PostgreSQL di ${databaseDir}...`);
    await pg.initialise();
  }

  console.log(`Menjalankan PostgreSQL lokal di port ${port}...`);
  await pg.start();
  await ensureDatabase();

  console.log(`PostgreSQL siap: ${databaseUrl.toString()}`);
  console.log('Tekan Ctrl+C untuk menghentikan database.');

  let stopping = false;
  const shutdown = async () => {
    if (stopping) {
      return;
    }

    stopping = true;
    console.log('\nMenghentikan PostgreSQL lokal...');
    await pg.stop().catch((error) => console.error(error));
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());

  await new Promise(() => undefined);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
