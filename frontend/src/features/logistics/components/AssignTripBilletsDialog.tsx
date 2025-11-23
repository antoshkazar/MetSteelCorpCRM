import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Checkbox,
  Typography,
  Chip,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useAssignTripBillet, useRemoveTripBillet } from '../hooks';
import type { Trip } from '../types';
import type { Billet } from '../../billets/types';
import { useLocale } from '../../../i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  trip: Trip | null;
  billets?: Billet[];
}

export const AssignTripBilletsDialog = ({
  open,
  onClose,
  trip,
  billets,
}: Props) => {
  const { t } = useLocale();
  const assignMutation = useAssignTripBillet();
  const removeMutation = useRemoveTripBillet();
  const alreadyAssigned = new Set(
    (trip?.tripBillets ?? []).map((tb) => tb.billet?.id ?? ''),
  );
  const [selected, setSelected] = useState<
    Array<{ billetId: string; layerIndex: number; positionIndex: number }>
  >([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelected([]);
      setError(null);
    }
  }, [open]);

  const toggle = (billetId: string) => {
    if (alreadyAssigned.has(billetId)) return;
    setSelected((prev) => {
      const existing = prev.find((p) => p.billetId === billetId);
      if (existing) {
        return prev.filter((p) => p.billetId !== billetId);
      }
      return [...prev, { billetId, layerIndex: 0, positionIndex: 0 }];
    });
  };

  const updateField = (
    billetId: string,
    key: 'layerIndex' | 'positionIndex',
    value: number,
  ) => {
    setSelected((prev) =>
      prev.map((item) =>
        item.billetId === billetId ? { ...item, [key]: value } : item,
      ),
    );
  };

  const handleAssign = async () => {
    if (!trip) return;
    if (!selected.length) {
      setError(t('logistics.trips.assign.validation.noBillets'));
      return;
    }
    setError(null);
    try {
      for (const item of selected) {
        await assignMutation.mutateAsync({
          tripId: trip.id,
          billetId: item.billetId,
          layerIndex: item.layerIndex,
          positionIndex: item.positionIndex,
        });
      }
      onClose();
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to assign billets';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {t('logistics.trips.assign.title')}{' '}
        {trip ? trip.machine?.registrationNumber : ''}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Typography variant="body2" color="text.secondary">
            {t('logistics.trips.assign.helper')}
          </Typography>
          {trip?.tripBillets && trip.tripBillets.length > 0 && (
            <Stack spacing={1}>
              <Typography variant="subtitle2">
                {t('logistics.trips.assign.assigned')}
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {trip.tripBillets.map((tb) => (
                  <Chip
                    key={tb.billet?.id ?? tb.id}
                    label={tb.billet?.barcode ?? tb.billet?.id?.slice(0, 8) ?? '—'}
                    onDelete={
                      tb.billet?.id
                        ? () =>
                            removeMutation.mutate({
                              tripId: trip.id,
                              billetId: tb.billet!.id,
                            })
                        : undefined
                    }
                    disabled={removeMutation.isPending}
                  />
                ))}
              </Stack>
            </Stack>
          )}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell />
                <TableCell>{t('billets.table.barcode')}</TableCell>
                <TableCell>{t('billets.table.mass')}</TableCell>
                <TableCell>{t('logistics.trips.assign.layer')}</TableCell>
                <TableCell>{t('logistics.trips.assign.position')}</TableCell>
                <TableCell>{t('logistics.trips.assign.already')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {billets?.map((billet) => {
                const current = selected.find((s) => s.billetId === billet.id);
                const isAssigned = alreadyAssigned.has(billet.id);
                return (
                  <TableRow key={billet.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={!!current || isAssigned}
                        onChange={() => toggle(billet.id)}
                        disabled={isAssigned}
                      />
                    </TableCell>
                    <TableCell>{billet.barcode ?? billet.id.slice(0, 8)}</TableCell>
                    <TableCell>{billet.massKg.toLocaleString()} kg</TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        type="number"
                        inputProps={{ min: 0 }}
                        value={current?.layerIndex ?? 0}
                        onChange={(e) =>
                          updateField(billet.id, 'layerIndex', Number(e.target.value))
                        }
                        disabled={!current || isAssigned}
                        sx={{ width: 90 }}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        type="number"
                        inputProps={{ min: 0 }}
                        value={current?.positionIndex ?? 0}
                        onChange={(e) =>
                          updateField(billet.id, 'positionIndex', Number(e.target.value))
                        }
                        disabled={!current || isAssigned}
                        sx={{ width: 90 }}
                      />
                    </TableCell>
                    <TableCell>
                      {isAssigned && (
                        <Chip
                          size="small"
                          color="info"
                          label={t('logistics.trips.assign.alreadyAssignedChip')}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          variant="contained"
          onClick={handleAssign}
          disabled={assignMutation.isPending || !trip}
        >
          {t('logistics.trips.assign.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
