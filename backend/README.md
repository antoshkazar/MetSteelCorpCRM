## Backend service (NestJS + PostgreSQL)

This directory hosts the NestJS backend that exposes REST APIs for the smelting-plant automation platform. The stack includes `@nestjs/config`, `TypeORM`, PostgreSQL, and Swagger UI.

## Prerequisites
- Node.js 20.x (LTS) and npm 10.x
- PostgreSQL 14+ reachable via the connection parameters defined in `.env`

## Environment configuration
1. Duplicate the template: `cp .env.example .env`
2. Adjust the database credentials, port, and optional flags (`DATABASE_SYNC`, `DATABASE_LOGGING`, `DATABASE_SSL`).

## Install & run
```bash
cd backend
npm install

# Development with live reload
npm run start:dev

# Production build + start
npm run build
npm run start:prod
```

The service listens on `http://localhost:${PORT}/api`, exposes Swagger UI at `http://localhost:${PORT}/api/docs`, and provides a basic health check at `/api/health`.

## Database migrations
1. Run `npm run migration:run` to apply the `src/migrations/0001-InitialSchema.ts` schema.
2. Any future schema work can use `npm run migration:generate -- MigrationName` or `npm run migration:revert`.
3. After migrations, run `npm run seed` to populate reference data and users.

## Authentication & seed data
1. Run `npm run seed` to create baseline accounts.
2. Default credentials (all share password `SteelPass123!` unless `SEED_USER_PASSWORD` is set):

| Role | Email |
| --- | --- |
| Owner | `owner@steelplant.local` |
| Shift Manager | `shift.manager@steelplant.local` |
| Logistician | `logistics@steelplant.local` |

Use `POST /api/auth/login` with email/password to retrieve a JWT (see Swagger docs). Each JWT must be sent via `Authorization: Bearer <token>` header to access protected routes, e.g., `/api/users`.

## Useful npm scripts
- `npm run lint` – Run ESLint
- `npm run test` / `npm run test:e2e` – Execute unit and e2e tests
- `npm run format` – Format sources with Prettier
- `npm run migration:run` – Apply pending TypeORM migrations
- `npm run migration:generate -- MigrationName` – Generate a migration (requires name)
- `npm run seed` – Seed default users, references, and roles

## Testing
- `npm test` runs the Jest suite (unit + lightweight integration) against an in-memory SQLite database.  
  Covered areas:
  - Smelting capacity validation logic.
  - Warehouse placement heuristic helpers (load + geometry constraints).
  - Truck loading heuristic (volume/load utilization and overflow handling).
  - Integration flow: furnace + smelting task lifecycle that generates billets and exposes them via the API.
- `npm run test:e2e` remains available for additional end‑to‑end coverage.

## Running with Docker Compose
1. From the repository root run:
   ```bash
   docker-compose up --build
   ```
2. The backend becomes available at `http://localhost:3000/api` with Swagger UI at `http://localhost:3000/api/docs`.
3. Stop the stack via:
   ```bash
   docker-compose down
   ```
