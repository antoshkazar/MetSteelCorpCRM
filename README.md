## DoneByAi — Steel Plant Automation

End-to-end system for smelting task planning, billet tracking, warehouse placement heuristics, truck loading/logistics, and client orders. It reduces idle furnaces, bad placements, and underfilled trucks by giving shift managers, warehouse workers, and logisticians one coordinated workflow.

### Tech stack
- Backend: NestJS, TypeORM (PostgreSQL), Swagger/OpenAPI.
- Frontend: React + Vite + MUI, React Query, Three.js for 3D load views.
- Tooling: Docker Compose, ts-node, Jest.

### How to run (docker-compose)
```bash
docker-compose up --build
```
Services:
- PostgreSQL: `localhost:5432` (db `steelplant`, user `steel_admin`, password `steel_pass`)
- Backend API: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`

Stop:
```bash
docker-compose down
```

### How to run manually
1) Database: ensure Postgres is running with the env in `docker-compose.yml` (or set `DATABASE_*` vars).  
2) Backend:
```bash
cd backend
npm install
npm run build
npm run start:dev      # or start:prod after build
```
3) Frontend:
```bash
cd frontend
npm install
npm run dev            # opens Vite dev server (default 5173)
```

### Swagger/OpenAPI
- UI: `http://localhost:3000/api/docs`
- Spec: `backend/openapi.json` (placeholder checked in). Regenerate with DB running:
```bash
cd backend
npm run export:openapi
```

### Key docs
- API overview: `docs/08-api-overview.md`
- DB schema details: `docs/09-db-schema-details.md`
- User stories coverage: `docs/10-user-stories-and-coverage.md`
- Extras & integrations: `docs/11-extra-features-and-integrations.md`
- User roles & stories source: `docs/02-user-roles-and-user-stories.md`

### Seeded users

All users share the default password `SteelPass123!` (override via `SEED_USER_PASSWORD` before running `npm run seed`).

| Role | Name | Email |
| --- | --- | --- |
| Owner | Owner One | owner@steelplant.local |
| Shift Manager | Shift Manager One | shift.manager@steelplant.local |
| Shift Manager | Shift Manager Two | shift.manager.night@steelplant.local |
| Furnace Operator | Furnace Operator Anna | operator.anna@steelplant.local |
| Furnace Operator | Furnace Operator Boris | operator.boris@steelplant.local |
| Warehouse Worker | Warehouse Worker Alex | warehouse.alex@steelplant.local |
| Warehouse Worker | Warehouse Worker Maria | warehouse.maria@steelplant.local |
| Logistician | Logistician One | logistics.plan@steelplant.local |
| Logistician | Logistician Two | logistics.ops@steelplant.local |
| Administrator | Admin Operations | admin.ops@steelplant.local |
| Administrator | Admin Support | admin.support@steelplant.local |

### AI tooling
Code, migrations, and documentation were authored with AI assistance (Cursor/ChatGPT). Prompts are preserved in `.cursor/` history.
