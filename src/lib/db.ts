import { Pool } from 'pg';

const globalForDb = globalThis as unknown as { pool?: Pool };

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing. Add it to .env.local; see .env.example.');
}

export const db = globalForDb.pool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX ?? 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  keepAlive: true,
  application_name: 'stillword-nextjs',
});

// Idle clients can fail after a network or database restart. Log pool-level
// errors so they are visible instead of becoming unhandled EventEmitter errors.
db.on('error', (error) => {
  console.error('[database] idle connection error:', error.message);
});

if (process.env.NODE_ENV !== 'production') globalForDb.pool = db;
