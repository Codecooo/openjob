import 'dotenv/config';
import { runner } from 'node-pg-migrate';

await runner({
  databaseUrl: {
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE,
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT),
  },
  dir: 'migrations',
  direction: 'up',
  migrationsTable: 'pgmigrations',
});
