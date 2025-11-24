# DB schema details (PostgreSQL)

## Core tables
- `users` — PK `id`. Role enum. Used for auth and placement history.
- `reference_*` — alloys, furnace types, machine types, status reference. PK `id`, unique names.
- `furnaces` — PK `id`; FK `furnace_type_id`; capabilities: max volume/mass, supported alloys (via join).
- `smelting_tasks` — PK `id`; FK `furnace_id`, `alloy_type_id`, `responsible_user_id`; planned/actual times; status enum; billets generated per task.

## Billets & placement
- `billets` — PK `id`; FK `smelting_task_id`, `alloy_type_id`, `current_zone_id`, `current_cell_id`, `client_order_id`; size, mass, status enum; coordinate fields (x/y/z mm).
- `warehouse` / `warehouse_zones` / `warehouse_cells` — hierarchical structure; cells have load/volume limits and status enum; FK cascade zone→cells.
- `placement_history` — PK `id`; FK `billet_id`, `from_zone_id`, `to_zone_id`, `from_cell_id`, `to_cell_id`, `user_id`, `trip_id`; `action` text (MOVE_CELL, MOVE_ZONE, TRIP_*); timestamp; optional coordinates; FK `trip_id` SET NULL.

## Logistics
- `machines` — PK `id`; body dimensions, payload, status enum (AVAILABLE, IN_TRIP, MAINTENANCE).
- `trips` — PK `id`; FK `machine_id`; route + planned/actual times; status enum; utilization metrics.
- `trip_billets` — PK `id`; FK `trip_id`, `billet_id`; unique trip+billet; layer/position indices.

## Orders
- `client_orders` — PK `id`; client info; desired shipment date; status enum; payment status enum.
- `client_order_trips` — join table PK (order_id, trip_id) via `@JoinTable`.

## Constraints & behaviors
- Cascades: deleting a warehouse zone cascades to cells; deleting trips cascades trip_billets; deleting billets cascades placement_history.
- Unique: trip_billets trip+billet; machine registrationNumber; reference catalog names.
- Status propagation: trip status IN_PROGRESS/COMPLETED pushes billets to SHIPPED; CANCELLED reverts to LOADING; machine status flips to IN_TRIP only while trip IN_PROGRESS.
- Load checks: warehouse cell placement validates max loadKg and geometry; trip assignment blocks already shipped billets.
