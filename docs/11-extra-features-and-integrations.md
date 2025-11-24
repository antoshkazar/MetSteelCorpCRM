# Extra features and integrations

## Extras implemented
- 3D load visualization: interactive truck body and billet geometry (Three.js) with rotation/zoom, per-billet coloring.
- Warehouse placement heuristics: greedy 3D packing per cell with load/volume checks and coordinate tracking, plus apply/skip reporting.
- Logistics heuristics: truck suggestion by volume/mass, overlap prevention for machine schedules, automatic billet/machine status sync.
- Reference admin console: bulk JSON import/export for alloys, furnace/machine types, statuses; local heuristic tuning sliders.
- Placement history enrichment: records moves, trip assignments, and trip status changes with coordinates and user info.

## Library/service integrations
- UI: MUI for layout/forms, React Query for data caching, date-fns for formatting, Three.js for 3D views.
- Charts/visuals: timeline/schedule components (React) for smelting tasks; 3D truck view for logistics.
- Backend: NestJS + Swagger for API contract; TypeORM for Postgres.
- No external SaaS integrations; all components run locally.
