const { loadEnvConfig } = require('@next/env');
const { Pool } = require('pg');

loadEnvConfig(process.cwd());

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing. Check .env.local.');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000, max: 1 });
  try {
    const result = await pool.query(`
      SELECT current_database() AS database,
             current_user AS username,
             to_regclass('public.users') IS NOT NULL AS users_table,
             to_regclass('public.entries') IS NOT NULL AS entries_table
    `);
    const status = result.rows[0];
    console.log(`Connected to database "${status.database}" as "${status.username}".`);
    if (!status.users_table || !status.entries_table) {
      console.error('Schema is missing. Run: npm run db:setup');
      process.exitCode = 1;
      return;
    }
    console.log('Schema is ready (users and entries tables found).');
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error('\nDatabase check failed.');
  console.error(error.message);
  console.error('\nCheck PostgreSQL status and DATABASE_URL in .env.local.');
  process.exitCode = 1;
});
