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
  Checkbox,
  Typography,
  Chip,
} from '@mui/material';
import { useEffect, useState, useMemo } from 'react';
import { useAssignTripBillet, useRemoveTripBillet, useTrips } from '../hooks';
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
  const { data: trips } = useTrips();
  
  // Используем актуальные данные из query для обновления после удаления
  const currentTrip = useMemo(() => {
    if (!trip) return null;
    return trips?.find((t) => t.id === trip.id) ?? trip;
  }, [trip, trips]);
  
  const alreadyAssigned = useMemo(
    () =>
      new Set(
        (currentTrip?.tripBillets ?? []).map((tb) => tb.billet?.id ?? ''),
      ),
    [currentTrip?.tripBillets],
  );
  
  const [selected, setSelected] = useState<string[]>([]);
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
      if (prev.includes(billetId)) {
        return prev.filter((id) => id !== billetId);
      }
      return [...prev, billetId];
    });
  };

  const handleSave = async () => {
    if (!currentTrip) return;
    setError(null);
    try {
      // Добавляем новые болванки
      for (const billetId of selected) {
        if (!alreadyAssigned.has(billetId)) {
          await assignMutation.mutateAsync({
            tripId: currentTrip.id,
            billetId,
          });
        }
      }
      onClose();
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to assign billets';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  const handleRemove = async (billetId: string) => {
    if (!currentTrip) return;
    try {
      await removeMutation.mutateAsync({
        tripId: currentTrip.id,
        billetId,
      });
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to remove billet';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {t('logistics.trips.assign.title')}{' '}
        {currentTrip ? currentTrip.machine?.registrationNumber : ''}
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
          {currentTrip?.tripBillets && currentTrip.tripBillets.length > 0 && (
            <Stack spacing={1}>
              <Typography variant="subtitle2">
                {t('logistics.trips.assign.assigned')}
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {currentTrip.tripBillets.map((tb) => (
                  <Chip
                    key={tb.billet?.id ?? tb.id}
                    label={tb.billet?.barcode ?? tb.billet?.id?.slice(0, 8) ?? '—'}
                    onDelete={
                      tb.billet?.id
                        ? () => handleRemove(tb.billet!.id)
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
                <TableCell>{t('logistics.trips.assign.already')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {billets?.map((billet) => {
                const isSelected = selected.includes(billet.id);
                const isAssigned = alreadyAssigned.has(billet.id);
                return (
                  <TableRow key={billet.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={isSelected || isAssigned}
                        onChange={() => toggle(billet.id)}
                        disabled={isAssigned}
                      />
                    </TableCell>
                    <TableCell>{billet.barcode ?? billet.id.slice(0, 8)}</TableCell>
                    <TableCell>{billet.massKg.toLocaleString()} kg</TableCell>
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
          onClick={handleSave}
          disabled={assignMutation.isPending || !currentTrip}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
