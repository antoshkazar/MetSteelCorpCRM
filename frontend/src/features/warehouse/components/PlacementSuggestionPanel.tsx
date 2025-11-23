import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  CircularProgress,
} from '@mui/material';
import { useMemo, useState } from 'react';
import type { Billet } from '../../billets/types';
import type { Warehouse } from '../types';
import { useLocale } from '../../../i18n';
import { usePlacementSuggestion, useApplyPlacement } from '../hooks';
import { getStatusColor, getStatusChipSx } from '../../billets/utils';

interface Props {
  billets?: Billet[];
  warehouses?: Warehouse[];
  isBilletsLoading: boolean;
}

export const PlacementSuggestionPanel = ({
  billets,
  warehouses,
  isBilletsLoading,
}: Props) => {
  const { t } = useLocale();
  const suggestionMutation = usePlacementSuggestion();
  const applyPlacementMutation = useApplyPlacement();
  const [selectedBillets, setSelectedBillets] = useState<string[]>([]);
  const [warehouseId, setWarehouseId] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [snackbar, setSnackbar] = useState<{
    severity: 'success' | 'error';
    message: string;
  } | null>(null);

  const zones = useMemo(() => {
    const warehouse = warehouses?.find((w) => w.id === warehouseId);
    return warehouse?.zones ?? [];
  }, [warehouses, warehouseId]);

  const selectedSuggestions = suggestionMutation.data;

  const handleToggleBillet = (id: string) => {
    setSelectedBillets((prev) =>
      prev.includes(id) ? prev.filter((current) => current !== id) : [...prev, id],
    );
  };

  const handleSubmit = async () => {
    if (selectedBillets.length === 0) {
      setSnackbar({ severity: 'error', message: t('warehouse.placement.noBillets') });
      return;
    }
    if (!warehouseId && !zoneId) {
      setSnackbar({ severity: 'error', message: t('warehouse.placement.noTarget') });
      return;
    }
    try {
      await suggestionMutation.mutateAsync({
        warehouseId: zoneId ? undefined : warehouseId,
        zoneId: zoneId || undefined,
        billetIds: selectedBillets,
      });
      setSnackbar({ severity: 'success', message: t('warehouse.placement.success') });
    } catch (error) {
      console.error(error);
      setSnackbar({ severity: 'error', message: t('warehouse.placement.error') });
    }
  };

  const groupedByCell = useMemo(() => {
    const map = new Map<string, { billets: string[]; load: number; volume: number; placed: number }>();
    if (!selectedSuggestions) return map;
    selectedSuggestions.cellUtilization.forEach((cell) => {
      map.set(cell.cellId, {
        billets: [],
        load: cell.loadUtilization,
        volume: cell.volumeUtilization,
        placed: cell.placedBillets,
      });
    });
    selectedSuggestions.suggestions.forEach((suggestion) => {
      if (suggestion.status === 'PLACED' && suggestion.cellId) {
        const target = map.get(suggestion.cellId);
        if (target) {
          target.billets.push(suggestion.billetId);
        } else {
          map.set(suggestion.cellId, {
            billets: [suggestion.billetId],
            load: 0,
            volume: 0,
            placed: 0,
          });
        }
      }
    });
    return map;
  }, [selectedSuggestions]);

  const skippedBillets = selectedSuggestions?.suggestions.filter(
    (s) => s.status === 'SKIPPED',
  );

  const skippedBilletsDisplay = useMemo(() => {
    if (!skippedBillets || !billets) return [];
    return skippedBillets.map((entry) => {
      const billet = billets.find((b) => b.id === entry.billetId);
      return billet?.barcode ?? billet?.id.substring(0, 8) ?? entry.billetId.substring(0, 8);
    });
  }, [skippedBillets, billets]);

  const handleApply = async () => {
    if (!selectedSuggestions) return;
    const placements = selectedSuggestions.suggestions
      .filter((s) => s.status === 'PLACED' && s.cellId)
      .map((s) => ({
        billetId: s.billetId,
        cellId: s.cellId as string,
        positionXmm: s.position?.xMm,
        positionYmm: s.position?.yMm,
        positionZmm: s.position?.zMm,
      }));
    if (!placements.length) {
      setSnackbar({
        severity: 'error',
        message: t('warehouse.placement.noPlacements'),
      });
      return;
    }
    try {
      await applyPlacementMutation.mutateAsync({ assignments: placements });
      setSnackbar({
        severity: 'success',
        message: t('warehouse.placement.applied'),
      });
    } catch (error) {
      console.error(error);
      setSnackbar({
        severity: 'error',
        message: t('warehouse.placement.errorApply'),
      });
    }
  };

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" mb={2}>
          {t('warehouse.placement.title')}
        </Typography>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('warehouse.placement.selectWarehouse')}</InputLabel>
              <Select
                label={t('warehouse.placement.selectWarehouse')}
                value={warehouseId}
                onChange={(event) => {
                  setWarehouseId(event.target.value);
                  setZoneId('');
                }}
              >
                {warehouses?.map((warehouse) => (
                  <MenuItem key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>{t('warehouse.placement.selectZone')}</InputLabel>
              <Select
                label={t('warehouse.placement.selectZone')}
                value={zoneId}
                onChange={(event) => setZoneId(event.target.value)}
                disabled={!warehouseId}
              >
                {zones.map((zone) => (
                  <MenuItem key={zone.id} value={zone.id}>
                    {zone.code}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          <Box>
            <Typography variant="subtitle1" mb={1}>
              {t('warehouse.placement.selectBillets')}
            </Typography>
            {isBilletsLoading ? (
              <Stack alignItems="center" py={4}>
                <CircularProgress />
              </Stack>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell />
                    <TableCell>{t('billets.table.barcode')}</TableCell>
                    <TableCell>{t('billets.table.status')}</TableCell>
                    <TableCell>{t('billets.table.mass')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {billets?.map((billet) => (
                    <TableRow key={billet.id}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedBillets.includes(billet.id)}
                          onChange={() => handleToggleBillet(billet.id)}
                        />
                      </TableCell>
                      <TableCell>
                        {billet.barcode ?? billet.id.substring(0, 8)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={t(`billets.status.${billet.status}`)}
                          size="small"
                          color={getStatusColor(billet.status)}
                          sx={getStatusChipSx(billet.status)}
                        />
                      </TableCell>
                      <TableCell>{billet.massKg.toLocaleString()} kg</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Box>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={suggestionMutation.isPending}
          >
            {t('warehouse.placement.runSuggestion')}
          </Button>
        </Stack>
      </Paper>

      {suggestionMutation.isPending && (
        <Paper sx={{ p: 3 }}>
          <Stack alignItems="center" spacing={1}>
            <CircularProgress />
            <Typography>{t('warehouse.placement.running')}</Typography>
          </Stack>
        </Paper>
      )}

      {selectedSuggestions && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" mb={2}>
            {t('warehouse.placement.results')}
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            mb={2}
          >
            <Button
              variant="contained"
              onClick={handleApply}
              disabled={applyPlacementMutation.isPending}
            >
              {t('warehouse.placement.apply')}
            </Button>
          </Stack>
          {skippedBillets && skippedBillets.length > 0 && (
            <Box mb={2}>
              <Alert severity="warning">
                {t('warehouse.placement.skipped')}{' '}
                {skippedBilletsDisplay.join(', ')}
              </Alert>
            </Box>
          )}
          {groupedByCell.size === 0 ? (
            <Typography color="text.secondary">
              {t('warehouse.placement.noCells')}
            </Typography>
          ) : (
            <Stack spacing={2}>
              {[...groupedByCell.entries()].map(([cellId, info]) => (
                <Paper key={cellId} variant="outlined" sx={{ p: 2 }}>
                  <Typography fontWeight={600}>{cellId}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('warehouse.placement.loadUtilization', {
                      value: Math.round(info.load * 100),
                    })}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('warehouse.placement.volumeUtilization', {
                      value: Math.round(info.volume * 100),
                    })}
                  </Typography>
                  <Typography variant="body2">
                    {t('warehouse.placement.assignedBillets')}:{' '}
                    {info.billets.length > 0
                      ? info.billets.join(', ')
                      : t('warehouse.placement.none')}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>
      )}

      <Snackbar
        open={Boolean(snackbar)}
        autoHideDuration={4000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar(null)}
          severity={snackbar?.severity ?? 'success'}
          sx={{ width: '100%' }}
        >
          {snackbar?.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
};
