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
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import type { ClientOrder } from '../types';
import type { Billet } from '../../billets/types';
import { useAssignOrderBillets } from '../hooks';
import { useLocale } from '../../../i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  order: ClientOrder | null;
  billets?: Billet[];
}

export const AssignOrderBilletsDialog = ({
  open,
  onClose,
  order,
  billets,
}: Props) => {
  const { t } = useLocale();
  const assignMutation = useAssignOrderBillets();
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
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id],
    );
  };

  const handleAssign = async () => {
    if (!order) return;
    if (!selected.length) {
      setError(t('orders.assign.validation.noBillets'));
      return;
    }
    setError(null);
    try {
      await assignMutation.mutateAsync({ id: order.id, billetIds: selected });
      onClose();
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to assign billets';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{t('orders.assign.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          <Typography variant="body2" color="text.secondary">
            {t('orders.assign.helper')}
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell />
                <TableCell>{t('billets.table.barcode')}</TableCell>
                <TableCell>{t('billets.table.status')}</TableCell>
                <TableCell align="right">{t('billets.table.mass')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {billets?.map((billet) => (
                <TableRow key={billet.id} hover>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selected.includes(billet.id)}
                      onChange={() => toggle(billet.id)}
                    />
                  </TableCell>
                  <TableCell>{billet.barcode ?? billet.id.slice(0, 8)}</TableCell>
                  <TableCell>{t(`billets.status.${billet.status}`)}</TableCell>
                  <TableCell align="right">
                    {billet.massKg?.toLocaleString()} kg
                  </TableCell>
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
          onClick={handleAssign}
          disabled={assignMutation.isPending || !order}
        >
          {t('orders.assign.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
