const { loadEnvConfig } = require('@next/env');
const { Pool } = require('pg');
const fs = require('node:fs');
const path = require('node:path');

loadEnvConfig(process.cwd());

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing. Copy .env.example to .env.local first.');
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 3000,
    max: 1,
  });

  try {
    // Retry briefly so this works immediately after `docker compose up -d`.
    let connected = false;
    for (let attempt = 1; attempt <= 15; attempt += 1) {
      try {
        await pool.query('SELECT 1');
        connected = true;
        break;
      } catch (error) {
        if (attempt === 15) throw error;
        console.log(`Waiting for PostgreSQL (${attempt}/15)...`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
    if (!connected) throw new Error('Could not connect to PostgreSQL.');

    const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
    await pool.query(fs.readFileSync(schemaPath, 'utf8'));
    console.log('Database is ready. Tables and indexes are present.');
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error('\nDatabase setup failed.');
  console.error(error.message);
  console.error('\nCheck that PostgreSQL is running, DATABASE_URL is correct, and the database already exists.');
  process.exitCode = 1;
});
