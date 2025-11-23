# Роли пользователей и пользовательские истории

## Владелец
- **[MVP]** As an owner, I want to see a consolidated dashboard of furnace utilization and shipment KPIs, so that I can measure plant efficiency in near real time.
- **[MVP]** As an owner, I want to compare planned vs. actual throughput per alloy family, so that I can identify bottlenecks and prioritize investments.
- **[nice-to-have]** As an owner, I want automated alerts when downtime exceeds a threshold, so that I can intervene before contractual penalties arise.
- **[nice-to-have]** As an owner, I want scenario simulations for expanding warehouse capacity, so that I can justify capital expenditures.
- **[optional]** As an owner, I want monthly AI-generated summaries of improvement opportunities, so that I can align leadership on continuous optimization.

## Начальник смены
- **[MVP]** As a shift manager, I want to build and publish furnace schedules with alloy constraints, so that operators know the exact sequence for the shift.
- **[MVP]** As a shift manager, I want to reassign smelt tasks between furnaces when one goes down, so that I can avoid idle time.
- **[MVP]** As a shift manager, I want to monitor execution statuses in one timeline view, so that I can react to delays instantly.
- **[nice-to-have]** As a shift manager, I want to attach notes about safety incidents to specific tasks, so that the next shift learns from issues.
- **[optional]** As a shift manager, I want AI suggestions for optimal shift staffing, so that I can balance workload and experience levels.

## Оператор печи
- **[MVP]** As a furnace operator, I want to see my assigned tasks with required alloys and expected durations, so that I can prepare charge materials in advance.
- **[MVP]** As a furnace operator, I want to log actual start and end times via tablet, so that the system captures factual performance.
- **[MVP]** As a furnace operator, I want to mark blocks as ready for billet generation, so that downstream processes start automatically.
- **[nice-to-have]** As a furnace operator, I want quick access to maintenance checklists, so that I can record minor fixes without leaving the UI.
- **[optional]** As a furnace operator, I want voice input for status updates, so that I can operate hands-free in protective gear.

## Кладовщик
- **[MVP]** As a warehouse worker, I want to receive recommended cell placements with 3D coordinates, so that I can store billets efficiently.
- **[MVP]** As a warehouse worker, I want to confirm placement or report deviations, so that inventory stays accurate.
- **[must-have]** As a warehouse worker, I want visual cues for overweight or oversize alerts per cell, so that I avoid unsafe stacking.
- **[nice-to-have]** As a warehouse worker, I want batch printing of location labels and barcodes, so that moves are traceable.
- **[optional]** As a warehouse worker, I want AR guidance (tablet camera overlay) for complex placements, so that I reduce trial-and-error.

## Логист
- **[MVP]** As a logistician, I want to group ready billets into shipment batches, so that I can reserve trucks proactively.
- **[MVP]** As a logistician, I want heuristics that propose truck types based on volume and weight, so that I minimize underutilized trips.
- **[MVP]** As a logistician, I want to visualize loading layers per truck, so that loaders follow the plan and avoid rework.
- **[nice-to-have]** As a logistician, I want to simulate multiple departure sequences, so that I optimize dock occupancy.
- **[optional]** As a logistician, I want to share live tracking links with clients, so that customer service calls decrease.

## Администратор
- **[MVP]** As an administrator, I want to manage reference data for furnaces, warehouses, trucks, and alloys, so that the system stays up to date.
- **[MVP]** As an administrator, I want to provision users with roles and fixed credentials, so that access control remains simple but secure.
- **[must-have]** As an administrator, I want audit logs for critical configuration changes, so that I can trace who altered what.
- **[nice-to-have]** As an administrator, I want to configure parameters for placement and loading heuristics, so that the algorithm adapts to business rules.
- **[optional]** As an administrator, I want bulk import/export of reference catalogs, so that I can sync with external ERP systems.

