# Data Model & ER Diagram

This document consolidates the PostgreSQL schema for the smelting-plant automation platform described in the AI-CHALLENGE case. Measurements follow the conventions from the brief: volumes in cubic meters (m³), linear dimensions in millimeters (mm), mass in kilograms (kg), and timestamps in UTC (`timestamptz`).

## Dictionary & Governance Entities

| Entity | Purpose | Key Fields (type) |
| --- | --- | --- |
| `role` | Enumerates business roles. | `id uuid PK`, `code text unique`, `name text`, `description text` |
| `alloy_type` | Defines supported alloys and density for weight calculations. | `id uuid PK`, `code text unique`, `name text`, `density_kg_m3 numeric(10,2)`, `notes text` |
| `furnace_type` | Captures furnace families for reporting. | `id uuid PK`, `code text unique`, `name text`, `default_cycle_minutes int`, `description text` |
| `machine_type` | Models truck categories. | `id uuid PK`, `code text unique`, `name text`, `description text` |
| `status_reference` | Reusable statuses per entity type (e.g., `SMELTING_TASK:planned`). | `id uuid PK`, `entity_type text`, `code text`, `name text`, `description text`, `is_terminal boolean` |

## Core User Entity

| Entity | Purpose | Key Fields (type) |
| --- | --- | --- |
| `app_user` | People interacting with the system. | `id uuid PK`, `full_name text`, `role_id uuid FK role`, `email text unique`, `phone text`, `login text unique`, `password_hash text`, `is_active boolean`, `created_at timestamptz`, `updated_at timestamptz` |

Relationships:
- `role` 1 — * `app_user` (each user has exactly one role, roles reused across many users).

## Furnace & Smelting Planning

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| `furnace` | Physical furnace with capabilities. | `id uuid PK`, `name text`, `furnace_type_id uuid FK`, `location text`, `max_volume_m3 numeric(10,3)`, `max_mass_kg numeric(12,2)`, `supported_power_kw int`, `typical_duration_minutes int`, `status_id uuid FK status_reference`, `maintenance_notes text` |
| `furnace_alloy` | M:N link listing which alloys each furnace supports. | `furnace_id uuid FK`, `alloy_type_id uuid FK`, PK (furnace_id, alloy_type_id) |
| `smelting_task` | Planned and actual melts. | `id uuid PK`, `furnace_id uuid FK`, `alloy_type_id uuid FK`, `created_by_user_id uuid FK app_user`, `responsible_user_id uuid FK app_user`, `planned_volume_m3 numeric(10,3)`, `planned_mass_kg numeric(12,2)`, `planned_start_at timestamptz`, `planned_end_at timestamptz`, `actual_start_at timestamptz`, `actual_end_at timestamptz`, `status_id uuid FK status_reference`, `notes text` |

Relationships:
- `furnace_type` 1 — * `furnace`
- `status_reference (entity_type='FURNACE')` 1 — * `furnace`
- `furnace` 1 — * `smelting_task`
- `status_reference (entity_type='SMELTING_TASK')` 1 — * `smelting_task`
- `app_user` 1 — * `smelting_task` (creator/responsible, two separate FKs)
- `alloy_type` 1 — * `smelting_task`
- `furnace_alloy` ensures each task uses allowed alloy.

## Billet Generation & Tracking

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| `billet` | Output of smelting tasks. | `id uuid PK`, `smelting_task_id uuid FK`, `barcode text unique`, `alloy_type_id uuid FK`, `length_mm int`, `width_mm int`, `height_mm int`, `volume_m3 numeric(10,4)`, `mass_kg numeric(12,3)`, `status_id uuid FK status_reference`, `current_warehouse_id uuid FK`, `current_zone_id uuid FK`, `current_cell_id uuid FK`, `created_at timestamptz`, `updated_at timestamptz` |
| `billet_cell_allocation` | Active placement of billets inside a cell with relative coordinates. | `id uuid PK`, `billet_id uuid FK`, `cell_id uuid FK`, `offset_x_mm int`, `offset_y_mm int`, `offset_z_mm int`, `rotation_deg int`, `is_active boolean`, `allocated_at timestamptz` |
| `billet_placement_history` | O→O record of every move. | `id uuid PK`, `billet_id uuid FK`, `from_cell_id uuid FK nullable`, `to_cell_id uuid FK nullable`, `moved_by_user_id uuid FK`, `moved_at timestamptz`, `comment text` |

Relationships:
- `smelting_task` 1 — * `billet`
- `status_reference (entity_type='BILLET')` 1 — * `billet`
- `warehouse_cell` 1 — * `billet_cell_allocation`
- `billet` 1 — * `billet_cell_allocation`
- `billet` 1 — * `billet_placement_history`
- `app_user` 1 — * `billet_placement_history`

## Warehouse Hierarchy & Constraints

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| `warehouse` | High-level storage facility. | `id uuid PK`, `name text`, `code text unique`, `type text check ('open','closed')`, `length_mm int`, `width_mm int`, `height_mm int`, `address text`, `status_id uuid FK`, `notes text` |
| `warehouse_zone` | Functional zones (storage, buffer, loading). | `id uuid PK`, `warehouse_id uuid FK`, `code text`, `purpose text check ('storage','buffer','shipping')`, `safety_params jsonb`, `status_id uuid FK`, `max_fire_load numeric(12,2)` |
| `warehouse_cell` | Atomic placement cell. | `id uuid PK`, `zone_id uuid FK`, `code text`, `length_mm int`, `width_mm int`, `height_mm int`, `max_load_kg numeric(12,2)`, `max_volume_m3 numeric(10,3)`, `status_id uuid FK`, `origin_x_mm int`, `origin_y_mm int`, `level_index int`, `current_free_volume_m3 numeric(10,3)` |

Relationships:
- `warehouse` 1 — * `warehouse_zone`
- `warehouse_zone` 1 — * `warehouse_cell`
- `status_reference` reused for warehouse/zone/cell states (e.g., `in_service`, `blocked`).
- `billet` references current warehouse/zone/cell for quick lookup; actual occupancy stored via `billet_cell_allocation`.

## Fleet & Trips

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| `machine` | Trucks or trailers. | `id uuid PK`, `machine_type_id uuid FK`, `registration_number text unique`, `owner_type text check ('own','rented')`, `cargo_length_mm int`, `cargo_width_mm int`, `cargo_height_mm int`, `max_payload_kg numeric(12,2)`, `max_volume_m3 numeric(10,3)`, `status_id uuid FK`, `notes text` |
| `trip` | A scheduled shipment. | `id uuid PK`, `machine_id uuid FK`, `departure_point text`, `arrival_point text`, `planned_departure_at timestamptz`, `planned_arrival_at timestamptz`, `actual_departure_at timestamptz`, `actual_arrival_at timestamptz`, `status_id uuid FK`, `volume_utilization_pct numeric(5,2)`, `mass_utilization_pct numeric(5,2)`, `created_by_user_id uuid FK`, `approved_by_user_id uuid FK`, `comments text` |
| `trip_billet` | Junction storing per-layer placement. | `trip_id uuid FK`, `billet_id uuid FK`, `layer_index int`, `position_in_layer int`, `orientation text`, PK (`trip_id`,`billet_id`) |

Relationships:
- `machine_type` 1 — * `machine`
- `status_reference (entity_type='MACHINE')` 1 — * `machine`
- `machine` 1 — * `trip`
- `status_reference (entity_type='TRIP')` 1 — * `trip`
- `trip` M — N `billet` via `trip_billet`
- `app_user` (creator/approver) linked to `trip`

## Client Orders & Fulfillment

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| `client_order` | Customer demand. | `id uuid PK`, `order_number text unique`, `client_company text`, `client_contact text`, `requested_ship_date timestamptz`, `status_id uuid FK`, `payment_status text`, `notes text`, `created_at timestamptz` |
| `client_order_item` | Requested billet specification or exact billet count. | `id uuid PK`, `client_order_id uuid FK`, `alloy_type_id uuid FK`, `required_length_mm int`, `required_width_mm int`, `required_height_mm int`, `required_mass_kg numeric(12,2)`, `quantity int` |
| `order_billet_link` | Maps actual billets to order items. | `client_order_item_id uuid FK`, `billet_id uuid FK`, `allocated_at timestamptz`, PK (`client_order_item_id`,`billet_id`) |
| `order_trip_link` | Associates trips delivering the order. | `client_order_id uuid FK`, `trip_id uuid FK`, PK (`client_order_id`,`trip_id`) |

Relationships:
- `status_reference (entity_type='CLIENT_ORDER')` 1 — * `client_order`
- `client_order` 1 — * `client_order_item`
- `client_order_item` M — N `billet` via `order_billet_link`
- `client_order` M — N `trip` via `order_trip_link`

## Additional Constraints & Notes
- Volume/mass calculations are stored on `billet`, `machine`, and `furnace` rows to support quick heuristics.
- Referential integrity enforces consistent allocation: a billet cannot be linked to a trip or warehouse cell if its status is incompatible (validated in application/business logic or via CHECK constraints).
- `status_reference.entity_type` allows reuse of the same table across domain objects while keeping semantic codes distinct.
- Audit-ready timestamps (`created_at`, `updated_at`) should be implemented as default `now()` triggers where relevant.

## Mermaid ER Diagram

```
erDiagram
    ROLE ||--o{ APP_USER : "assigned_role"
    APP_USER ||--o{ SMELTING_TASK : "created_by / responsible"
    FURNACE_TYPE ||--o{ FURNACE : "type"
    STATUS_REFERENCE ||--o{ FURNACE : "status"
    FURNACE ||--o{ SMELTING_TASK : "scheduled_on"
    ALLOY_TYPE ||--o{ SMELTING_TASK : "alloy"
    SMELTING_TASK ||--o{ BILLET : "produces"
    STATUS_REFERENCE ||--o{ SMELTING_TASK : "status"
    STATUS_REFERENCE ||--o{ BILLET : "status"
    BILLET ||--o{ BILLET_CELL_ALLOCATION : "current_placement"
    WAREHOUSE ||--o{ WAREHOUSE_ZONE : "contains"
    WAREHOUSE_ZONE ||--o{ WAREHOUSE_CELL : "contains"
    WAREHOUSE_CELL ||--o{ BILLET_CELL_ALLOCATION : "slots"
    BILLET ||--o{ BILLET_PLACEMENT_HISTORY : "movement"
    APP_USER ||--o{ BILLET_PLACEMENT_HISTORY : "moved_by"
    MACHINE_TYPE ||--o{ MACHINE : "category"
    STATUS_REFERENCE ||--o{ MACHINE : "status"
    MACHINE ||--o{ TRIP : "uses"
    STATUS_REFERENCE ||--o{ TRIP : "status"
    TRIP ||--o{ TRIP_BILLET : "loads"
    BILLET ||--o{ TRIP_BILLET : "loaded_on"
    CLIENT_ORDER ||--o{ CLIENT_ORDER_ITEM : "specifies"
    CLIENT_ORDER_ITEM ||--o{ ORDER_BILLET_LINK : "fulfilled_with"
    BILLET ||--o{ ORDER_BILLET_LINK : "assigned_to_order"
    CLIENT_ORDER ||--o{ ORDER_TRIP_LINK : "delivered_by"
    TRIP ||--o{ ORDER_TRIP_LINK : "covers_order"
```

## Entity Summary
`role`, `app_user`, `alloy_type`, `furnace_type`, `furnace`, `furnace_alloy`, `status_reference`, `smelting_task`, `billet`, `billet_cell_allocation`, `billet_placement_history`, `warehouse`, `warehouse_zone`, `warehouse_cell`, `machine_type`, `machine`, `trip`, `trip_billet`, `client_order`, `client_order_item`, `order_billet_link`, `order_trip_link`.

