# Warehouse Placement Heuristic (3D Tetris Approximation)

## Purpose
Provide a fast, approximate suggestion for placing newly produced billets into warehouse cells while respecting load limits and cell dimensions. The heuristic is intentionally simple to keep runtime low and to give operators a starting layout they can tweak.

## Input (POST `/api/warehouses/placement-suggestion`)
```json
{
  "zoneId": "optional zone UUID",
  "warehouseId": "optional warehouse UUID (used when zoneId not provided)",
  "billetIds": ["uuid-1", "uuid-2", "..."]
}
```

- Either `zoneId` or `warehouseId` must be provided.
- Billets are fetched with their dimensions (mm), mass (kg), alloy density, and current placement to avoid reusing already full cells.

## Output
```json
{
  "suggestions": [
    {
      "billetId": "uuid-1",
      "cellId": "cell-uuid",
      "position": { "xMm": 0, "yMm": 0, "zMm": 0 },
      "status": "PLACED"
    },
    {
      "billetId": "uuid-2",
      "status": "SKIPPED",
      "reason": "No cell with enough free load/volume"
    }
  ],
  "cellUtilization": [
    {
      "cellId": "cell-uuid",
      "loadUtilization": 0.72,
      "volumeUtilization": 0.65,
      "placedBillets": 3
    }
  ]
}
```

## Algorithm Steps
1. **Select Cells**  
   - If `zoneId` provided: use cells in that zone.  
   - Else use all cells from the warehouse and its zones.  
   - Only cells not blocked (status `AVAILABLE` or `RESERVED`) are considered.

2. **Sort Billets**  
   - Compute billet volume `length × width × height` (mm³).  
   - Sort billets descending by volume so larger items get placed first.

3. **Cell State Initialization**  
   - Track free load (kg) and free volume (mm³) per cell.  
   - Maintain simple cursors for X/Y/Z positioning plus max row width and layer height.

4. **Greedy Placement**  
   - For each billet, iterate over cells and attempt to place it:  
     - Check free load and volume.  
     - Try to place at current cursor `(x,y,z)`; if it doesn’t fit, start new row (reset X, advance Y), then new layer (reset X/Y, advance Z).  
     - On success, record coordinates, reduce free load/volume, and update row/layer trackers.  
     - On failure (no cell fits), mark billet as `SKIPPED`.

5. **Utilization Metrics**  
   - For each cell, compute load utilization = `(maxLoadKg - freeKg) / maxLoadKg`.  
   - Volume utilization uses mm³ estimates `(cellVolume - freeVolume) / cellVolume`.

## Limitations / Assumptions
- **Approximate**: the heuristic is greedy and may not find the global optimum.
- **Axis-aligned placements** only; no rotation of billets.
- **Uniform density**: volume calculation is purely geometric; real objects may have unusable voids.
- **No collision check within coordinates** beyond simple layering logic.
- **Static cell shape**: assumes all cells are rectangular prisms with uniform height.
- **No reservation persistence**: the endpoint only suggests positions—it does not update the database until operators confirm placements.

