## DoneByAi — Steel Plant Automation

This repository hosts the steel-plant automation backend (NestJS) plus supporting documentation.

### Prerequisites
- Docker + Docker Compose

### Run locally with Docker
```bash
docker-compose up --build
```

Services:
- PostgreSQL: `localhost:5432` (db `steelplant`, user `steel_admin`, password `steel_pass`)
- Backend API: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`

To stop containers:
```bash
docker-compose down
```

For non-container workflows and additional scripts see `backend/README.md`.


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