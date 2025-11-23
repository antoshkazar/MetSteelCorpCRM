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
                <TableCell>{t('billets.history.from')}</TableCell>
                <TableCell>{t('billets.history.to')}</TableCell>
                <TableCell>{t('billets.history.user')}</TableCell>
                <TableCell>{t('billets.history.position')}</TableCell>
                <TableCell>{t('billets.history.comment')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((entry) => {
                const { from, to } = formatLocation(entry);
                const position =
                  entry.toPositionXmm !== null &&
                  entry.toPositionYmm !== null &&
                  entry.toPositionZmm !== null
                    ? `${entry.toPositionXmm}, ${entry.toPositionYmm}, ${entry.toPositionZmm}`
                    : '—';
                return (
                  <TableRow key={entry.id}>
                    <TableCell>
                      {format(new Date(entry.timestamp), 'dd.MM.yyyy HH:mm')}
                    </TableCell>
                    <TableCell>{from}</TableCell>
                    <TableCell>{to}</TableCell>
                    <TableCell>{entry.user?.fullName ?? '—'}</TableCell>
                    <TableCell>{position}</TableCell>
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

