import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Stack,
  CircularProgress,
} from '@mui/material';
import { format } from 'date-fns';
import { useLocale } from '../../../i18n';
import { useBilletPlacementHistory } from '../../warehouse/hooks';
import type { PlacementHistoryEntry } from '../../warehouse/api';

interface Props {
  open: boolean;
  onClose: () => void;
  billetId: string | null;
}

export const BilletHistoryDialog = ({ open, onClose, billetId }: Props) => {
  const { t } = useLocale();
  const { data: history, isLoading } = useBilletPlacementHistory(billetId);

  const formatLocation = (entry: PlacementHistoryEntry) => {
    const from = entry.fromCell
      ? `${entry.fromCell.code} (${entry.fromZone?.code ?? '—'})`
      : entry.fromZone
        ? entry.fromZone.code
        : '—';
    const to = entry.toCell
      ? `${entry.toCell.code} (${entry.toZone?.code ?? '—'})`
      : entry.toZone
        ? entry.toZone.code
        : '—';
    return { from, to };
  };

  const formatAction = (action: PlacementHistoryEntry['action']) => {
    const key = `billets.history.actions.${action}`;
    const translation = t(key as any);
    return translation === key ? action : translation;
  };

  const formatTrip = (entry: PlacementHistoryEntry) => {
    if (!entry.trip) {
      return '—';
    }
    const machine = entry.trip.machine
      ? `${entry.trip.machine.registrationNumber} · ${entry.trip.machine.machineType}`
      : null;
    const route = `${entry.trip.origin} → ${entry.trip.destination}`;
    return machine ? `${machine} (${route})` : route;
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{t('billets.history.title')}</DialogTitle>
      <DialogContent dividers>
        {isLoading ? (
          <Stack alignItems="center" py={4}>
            <CircularProgress />
          </Stack>
        ) : !history || history.length === 0 ? (
          <Typography color="text.secondary" align="center" py={4}>
            {t('billets.history.empty')}
          </Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('billets.history.timestamp')}</TableCell>
                <TableCell>{t('billets.history.action')}</TableCell>
                <TableCell>{t('billets.history.from')}</TableCell>
                <TableCell>{t('billets.history.to')}</TableCell>
                <TableCell>{t('billets.history.trip')}</TableCell>
                <TableCell>{t('billets.history.user')}</TableCell>
                <TableCell>{t('billets.history.comment')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((entry) => {
                const { from, to } = formatLocation(entry);
                return (
                  <TableRow key={entry.id}>
                    <TableCell>
                      {format(new Date(entry.timestamp), 'dd.MM.yyyy HH:mm')}
                    </TableCell>
                    <TableCell>{formatAction(entry.action)}</TableCell>
                    <TableCell>{from}</TableCell>
                    <TableCell>{to}</TableCell>
                    <TableCell>{formatTrip(entry)}</TableCell>
                    <TableCell>{entry.user?.fullName ?? '—'}</TableCell>
                    <TableCell>{entry.comment ?? '—'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.close')}</Button>
      </DialogActions>
    </Dialog>
  );
};
