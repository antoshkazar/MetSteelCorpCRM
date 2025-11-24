# User stories coverage
Source: `docs/02-user-roles-and-user-stories.md`. Status legend: **Covered** / **Partially covered** / **Not covered**.

| Role | Story | Priority | Coverage | Notes |
| --- | --- | --- | --- | --- |
| Owner | Dashboard of furnace utilization & shipment KPIs | MVP | Not covered | Data exists but no consolidated KPI dashboard. |
| Owner | Compare planned vs actual throughput per alloy | MVP | Partially covered | Planned/actual times and alloys stored; no analytics view. |
| Owner | Downtime alerts | nice-to-have | Not covered | No alerting. |
| Owner | Scenario simulations for warehouse expansion | nice-to-have | Not covered | |
| Owner | Monthly AI improvement summaries | optional | Not covered | |
| Shift manager | Build/publish furnace schedules with alloy constraints | MVP | Covered | Smelting task planner with alloy + furnace constraints. |
| Shift manager | Reassign tasks when furnace down | MVP | Partially covered | Tasks editable; no automated rebalancing helper. |
| Shift manager | Monitor execution in one timeline | MVP | Partially covered | Task timeline present; no multi-shift dashboard. |
| Shift manager | Safety incident notes | nice-to-have | Not covered | |
| Shift manager | AI staffing suggestions | optional | Not covered | |
| Furnace operator | See assigned tasks with alloys/durations | MVP | Covered | Tasks list per furnace/operator. |
| Furnace operator | Log actual start/end | MVP | Covered | Actual timestamps editable. |
| Furnace operator | Mark blocks ready for billets | MVP | Covered | Billet generation from task. |
| Furnace operator | Maintenance checklists | nice-to-have | Not covered | |
| Furnace operator | Voice input | optional | Not covered | |
| Warehouse worker | Recommended placements with 3D coords | MVP | Covered | Heuristic placement + apply coordinates. |
| Warehouse worker | Confirm placement/deviations | MVP | Covered | Apply placement with comments; history stored. |
| Warehouse worker | Visual overweight/oversize cues | must-have | Partially covered | Capacity validation errors; no persistent visual cues. |
| Warehouse worker | Batch printing labels/barcodes | nice-to-have | Not covered | |
| Warehouse worker | AR guidance | optional | Not covered | |
| Logistician | Group ready billets into shipments | MVP | Covered | Assign billets to trips/orders. |
| Logistician | Heuristics propose truck types | MVP | Covered | Loading suggestion endpoint/UI. |
| Logistician | Visualize loading layers per truck | MVP | Covered | 3D load view. |
| Logistician | Simulate departure sequences | nice-to-have | Not covered | |
| Logistician | Share live tracking links | optional | Not covered | |
| Administrator | Manage reference data (furnaces/warehouses/trucks/alloys) | MVP | Covered | Reference UI with CRUD/import/export. |
| Administrator | Provision users with roles | MVP | Covered | Users controller; seeded roles. |
| Administrator | Audit logs for config changes | must-have | Not covered | |
| Administrator | Configure heuristics parameters | nice-to-have | Partially covered | Local slider-based tuning (frontend-only). |
| Administrator | Bulk import/export catalogs | optional | Partially covered | JSON import/export in reference UI. |
