# Stillword

A private journaling app built with Next.js App Router, PostgreSQL, and server actions. Each account can create, view, edit, and delete its own entries.

## Run locally with Docker

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`. Set `SESSION_SECRET` to a random value with at least 32 characters (for example, generate one with `openssl rand -base64 32`).
3. Start Docker and the database: `sudo systemctl enable --now docker`, then `sudo docker compose up -d db`.
4. Create/update the tables: `npm run db:setup`.
5. Check the connection and schema: `npm run db:check`.
6. Start the app: `npm run dev`.

The Compose service uses PostgreSQL 16, waits for readiness, and stores data in a named volume so restarting the container does not erase entries. Stop it with `sudo docker compose down`; that keeps the data volume.

## Run PostgreSQL directly

Create a PostgreSQL database and user, then set `DATABASE_URL` in `.env.local`. Apply the schema with `npm run db:setup` and verify it with `npm run db:check`. On CachyOS/Arch, install PostgreSQL if needed (`sudo pacman -S postgresql`). On a fresh install only, initialize its data directory once with `sudo -iu postgres initdb -D /var/lib/postgres/data`, then start it with `sudo systemctl enable --now postgresql`. Create an application role and database with `sudo -iu postgres psql`, then run `CREATE ROLE stillword LOGIN PASSWORD 'choose-a-local-password';` and `CREATE DATABASE stillword OWNER stillword;` at the SQL prompt. Set `DATABASE_URL=postgresql://stillword:choose-a-local-password@localhost:5432/stillword` in `.env.local`, then run the setup and check commands above.

## Database troubleshooting

- **Connection refused / `ECONNREFUSED`:** start Docker (`sudo systemctl enable --now docker`), then run `sudo docker compose up -d db` and `sudo docker compose ps`.
- **Docker socket permission denied:** run Docker commands with `sudo` (for example, `sudo docker compose up -d db`) or configure your user’s Docker access and start a new login session.
- **Password authentication failed:** make sure `.env.local` uses the same user/password as `docker-compose.yml`. If you changed the Compose credentials after the volume was initialized, the old database volume keeps its original credentials.
- **Database does not exist:** use `stillword` as the database name in `DATABASE_URL`; the Compose service creates it on first initialization.
- **Missing table / relation:** run `npm run db:setup`.
- **No such file or directory / `DATABASE_URL` missing:** copy `.env.example` to `.env.local` in the project root.

Session cookies are HTTP-only, signed, and expire after seven days. Passwords are stored as bcrypt hashes.
