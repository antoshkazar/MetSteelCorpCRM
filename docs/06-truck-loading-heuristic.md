# Truck Loading Heuristic (Greedy Packing)

## Purpose
Provide a fast recommendation for how billets can be packed into available trucks (machines) while staying within body volume and load capacity limits. The heuristic is intentionally greedy: it prioritizes speed, transparency, and "good enough" load factors that operators can further refine.

## Endpoint
`POST /api/logistics/loading-suggestion`

### Request Body
```json
{
  "billetIds": ["uuid-1", "uuid-2"],
  "machineIds": ["uuid-truck-a"],
  "machineTypes": ["MEGA_TRUCK_25T"],
  "sortBy": "VOLUME"
}
```

- `billetIds` — required list of billets to ship.
- Provide either `machineIds`, `machineTypes`, or neither:
  - `machineIds`: explicit trucks to use (any status).
  - `machineTypes`: fetch available trucks of those types.
  - none: use all trucks in status `AVAILABLE`.
- `sortBy`: `VOLUME` (default) or `MASS` to decide how billets are ordered before packing.

### Response Body
```json
{
  "proposedTrips": [
    {
      "machineId": "uuid-truck-a",
      "machineType": "MEGA_TRUCK_25T",
      "registrationNumber": "A123BC-77",
      "volumeUtilization": 0.74,
      "loadUtilization": 0.82,
      "billets": [
        { "billetId": "uuid-1", "volumeM3": 1.25, "massKg": 1150 },
        { "billetId": "uuid-2", "volumeM3": 0.75, "massKg": 840 }
      ]
    }
  ],
  "unassignedBillets": [
    {
      "billetId": "uuid-3",
      "reason": "No remaining capacity on selected machines"
    }
  ]
}
```

## Algorithm Steps
1. **Fetch & Validate Inputs**
   - Ensure all requested billets and machines exist.
   - Compute per-machine capacity (`bodyLength × width × height` and `loadCapacityKg`).
2. **Sort Billets**
   - Default: descending by volume (mm³) to place largest billets first.
   - Optional: sort by mass instead.
3. **Greedy Packing per Machine**
   - Iterate machines ordered by load capacity.
   - Track used volume and load.
   - For every billet not yet placed, check if adding it would exceed either limit; if not, assign it to the current machine.
4. **Utilization Metrics**
   - `volumeUtilization = usedVolume / machineVolume` (rounded to 3 decimals).
   - `loadUtilization = usedLoad / loadCapacity`.
5. **Unassigned Reasons**
   - If a billet cannot fit into any machine due to raw size/weight → `"Billet exceeds capacity of selected machines"`.
   - Otherwise → `"No remaining capacity on selected machines"`.

## Characteristics & Limitations
- **Approximate**: The heuristic is greedy and does not backtrack; different ordering may yield better packing.
- **Axis-aligned fit**: Uses pure volume; no rotation or partial overlap detection.
- **Single-trip focus**: Output suggests how to fill currently selected trucks; it does not generate chronological schedules.
- **No persistence**: The endpoint only suggests packing; operators must create trips/assignments to store results.
- **Sensitivity to data quality**: Missing truck dimensions or zero capacities will skip the machine entirely.

Use the endpoint to quickly estimate which billets should go to which truck and what utilization to expect before locking in actual trips.

