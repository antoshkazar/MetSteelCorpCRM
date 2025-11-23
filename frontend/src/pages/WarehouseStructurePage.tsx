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

type DialogType = 'warehouse' | 'zone' | 'cell' | null;

const WarehouseStructurePage = () => {
  const { data, isLoading } = useWarehousesStructure();
  const { t } = useLocale();
  const [dialog, setDialog] = useState<DialogType>(null);

  const zoneCount = useMemo(
    () => data?.reduce((acc, warehouse) => acc + (warehouse.zones?.length ?? 0), 0) ?? 0,
    [data],
  );

  const hasWarehouses = (data?.length ?? 0) > 0;
  const hasZones = zoneCount > 0;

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
                onClick={() => setDialog('warehouse')}
              >
                {t('warehouse.actions.addWarehouse')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setDialog('zone')}
                disabled={!hasWarehouses}
              >
                {t('warehouse.actions.addZone')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setDialog('cell')}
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
        <WarehouseStructureView warehouses={data} isLoading={isLoading} />
      </Stack>
      <CreateWarehouseDialog open={dialog === 'warehouse'} onClose={() => setDialog(null)} />
      <CreateZoneDialog
        open={dialog === 'zone'}
        onClose={() => setDialog(null)}
        warehouses={data}
      />
      <CreateCellDialog
        open={dialog === 'cell'}
        onClose={() => setDialog(null)}
        warehouses={data}
      />
    </>
  );
};

export default WarehouseStructurePage;

