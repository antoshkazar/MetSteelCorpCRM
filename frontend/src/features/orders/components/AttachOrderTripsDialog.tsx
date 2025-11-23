import {
  Alert,
  Button,
  Checkbox,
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
} from '@mui/material';
import { useEffect, useState } from 'react';
import type { Trip } from '../../logistics/types';
import type { ClientOrder } from '../types';
import { useAttachOrderTrips } from '../hooks';
import { useLocale } from '../../../i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  order: ClientOrder | null;
  trips?: Trip[];
}

export const AttachOrderTripsDialog = ({
  open,
  onClose,
  order,
  trips,
}: Props) => {
  const { t } = useLocale();
  const attachMutation = useAttachOrderTrips();
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelected([]);
      setError(null);
    }
  }, [open]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleAttach = async () => {
    if (!order) return;
    if (!selected.length) {
      setError(t('orders.attach.validation.noTrips'));
      return;
    }
    setError(null);
    try {
      await attachMutation.mutateAsync({ id: order.id, tripIds: selected });
      onClose();
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to attach trips';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{t('orders.attach.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell />
                <TableCell>{t('logistics.trips.columns.machine')}</TableCell>
                <TableCell>{t('logistics.trips.columns.route')}</TableCell>
                <TableCell>{t('logistics.trips.columns.status')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {trips?.map((trip) => (
                <TableRow key={trip.id} hover>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selected.includes(trip.id)}
                      onChange={() => toggle(trip.id)}
                    />
                  </TableCell>
                  <TableCell>
                    {trip.machine?.registrationNumber} · {trip.machine?.machineType}
                  </TableCell>
                  <TableCell>
                    {trip.origin} → {trip.destination}
                  </TableCell>
                  <TableCell>{t(`logistics.trips.status.${trip.status}`)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          variant="contained"
          onClick={handleAttach}
          disabled={attachMutation.isPending || !order}
        >
          {t('orders.attach.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
