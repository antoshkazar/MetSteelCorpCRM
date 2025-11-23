import AddIcon from '@mui/icons-material/Add';
import { Button, Paper, Stack, Typography } from '@mui/material';
import { useState, useMemo } from 'react';
import { useWarehousesStructure } from '../features/warehouse/hooks';
import { WarehouseStructureView } from '../features/warehouse/components/WarehouseStructureView';
import {
  CreateCellDialog,
  CreateWarehouseDialog,
  CreateZoneDialog,
} from '../features/warehouse/components/WarehouseDialogs';
import { useLocale } from '../i18n';
import type { Warehouse, WarehouseZone, WarehouseCell } from '../features/warehouse/types';

type DialogType = 'warehouse' | 'zone' | 'cell' | null;

const WarehouseStructurePage = () => {
  const { data, isLoading } = useWarehousesStructure();
  const { t } = useLocale();
  const [dialog, setDialog] = useState<DialogType>(null);
  const [editItem, setEditItem] = useState<Warehouse | WarehouseZone | WarehouseCell | null>(null);

  const zoneCount = useMemo(
    () => data?.reduce((acc, warehouse) => acc + (warehouse.zones?.length ?? 0), 0) ?? 0,
    [data],
  );

  const hasWarehouses = (data?.length ?? 0) > 0;
  const hasZones = zoneCount > 0;

  const handleEditWarehouse = (warehouse: Warehouse) => {
    setEditItem(warehouse);
    setDialog('warehouse');
  };

  const handleEditZone = (zone: WarehouseZone) => {
    setEditItem(zone);
    setDialog('zone');
  };

  const handleEditCell = (cell: WarehouseCell) => {
    setEditItem(cell);
    setDialog('cell');
  };

  const handleCloseDialog = () => {
    setDialog(null);
    setEditItem(null);
  };

  const handleOpenCreate = (type: DialogType) => {
    setEditItem(null);
    setDialog(type);
  };

  return (
    <>
      <Stack spacing={3}>
        <Paper sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography variant="h6">{t('warehouse.structure.actionsTitle')}</Typography>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', sm: 'center' }}
            >
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenCreate('warehouse')}
              >
                {t('warehouse.actions.addWarehouse')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => handleOpenCreate('zone')}
                disabled={!hasWarehouses}
              >
                {t('warehouse.actions.addZone')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => handleOpenCreate('cell')}
                disabled={!hasZones}
              >
                {t('warehouse.actions.addCell')}
              </Button>
            </Stack>
            {!hasWarehouses && (
              <Typography variant="body2" color="text.secondary">
                {t('warehouse.structure.emptyHint')}
              </Typography>
            )}
          </Stack>
        </Paper>
        <WarehouseStructureView
          warehouses={data}
          isLoading={isLoading}
          onEditWarehouse={handleEditWarehouse}
          onEditZone={handleEditZone}
          onEditCell={handleEditCell}
        />
      </Stack>
      <CreateWarehouseDialog
        open={dialog === 'warehouse'}
        onClose={handleCloseDialog}
        item={editItem as Warehouse | undefined}
      />
      <CreateZoneDialog
        open={dialog === 'zone'}
        onClose={handleCloseDialog}
        warehouses={data}
        item={editItem as WarehouseZone | undefined}
      />
      <CreateCellDialog
        open={dialog === 'cell'}
        onClose={handleCloseDialog}
        warehouses={data}
        item={editItem as WarehouseCell | undefined}
      />
    </>
  );
};

export default WarehouseStructurePage;

