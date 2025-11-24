# API overview (grouped)

## Auth
- `POST /auth/login`, `POST /auth/refresh` – obtain/refresh JWT for all roles.

## Reference data
- `GET/POST/PATCH/DELETE /reference/...` – alloys, furnace types, machine types, status references. Use for admin-driven catalogs.
- Typical use: seed/update allowed alloys, truck body types, user roles.

## Users
- `GET/POST/PATCH/DELETE /users` – manage users with fixed credentials/roles.
- Typical use: onboard operators/logisticians, toggle activity.

## Smelting
- `GET/POST/PATCH/DELETE /smelting-tasks` – plan smelts with alloy, volume/mass, furnace, time window, statuses.
- `POST /smelting-tasks/:id/generate-billets` – generate billets by dimensions/alloy/density.
- Typical use: shift manager plans shift; operator updates actual times.

## Billets
- `GET /billets` – filter by status/alloy/task.
- `PATCH /billets/:id/status` – progress cooling → warehouse → loading → shipped.
- Typical use: mark billets ready, move through lifecycle.

## Warehouse
- `GET /warehouses` – structure with zones/cells.
- `PATCH /warehouses/cells/:cellId/place-billet` – place billet with coordinates.
- `PATCH /warehouses/zones/:zoneId/move-billet` – move to buffer/zone.
- `POST /warehouses/placement-suggestion` + `POST /warehouses/apply-placement` – heuristic placement recommendations and application.
- `GET /warehouses/billets/:id/history` – placement + trip history.
- Typical use: warehouse worker receives suggested cell and confirms with coordinates.

## Logistics
- `GET/POST/PATCH/DELETE /logistics/machines` – manage fleet.
- `GET/POST/PATCH/DELETE /logistics/trips` – plan trips; status changes auto-adjust machine availability and billet statuses.
- `POST /logistics/trips/:tripId/billets` + `DELETE /logistics/trips/:tripId/billets/:billetId` – manage trip cargo.
- `POST /logistics/loading-suggestion` – heuristic packing by volume/mass.
- Typical use: pick machine, ensure no overlap window, assign billets, visualize 3D load.

## Orders
- `GET/POST/PATCH/DELETE /orders` – manage client orders, status, payment status.
- `POST /orders/:id/billets` / `DELETE /orders/:id/billets/:billetId` – link billets.
- `POST /orders/:id/trips` / `DELETE /orders/:id/trips/:tripId` – link trips.
- `GET /orders/:id/details` – order + billets + trips + fulfillment KPIs.
- Typical use: logistician binds billets/trips to customer order and tracks fulfillment.
