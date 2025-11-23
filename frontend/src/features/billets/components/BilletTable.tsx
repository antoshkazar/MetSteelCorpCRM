import {
  Chip,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Snackbar,
  Alert,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import HistoryIcon from '@mui/icons-material/History';
import { useState } from 'react';
import type { Billet, BilletStatus } from '../types';
import { useLocale } from '../../../i18n';
import { useUpdateBilletStatus } from '../hooks';
import { getStatusColor, getStatusChipSx } from '../utils';
import { BilletHistoryDialog } from './BilletHistoryDialog';

interface Props {
  billets?: Billet[];
  isLoading: boolean;
}

const statusOptions: BilletStatus[] = [
  'COOLING',
  'ON_WAREHOUSE',
  'LOADING',
  'SHIPPED',
];

export const BilletTable = ({ billets, isLoading }: Props) => {
  const { t } = useLocale();
  const updateStatus = useUpdateBilletStatus();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ message: string; severity: 'success' | 'error' } | null>(null);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [historyBilletId, setHistoryBilletId] = useState<string | null>(null);

  const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>, billet: Billet) => {
    setAnchorEl(event.currentTarget);
    setSelectedId(billet.id);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedId(null);
  };

  const handleStatusChange = async (status: BilletStatus) => {
    if (!selectedId) return;
    try {
      await updateStatus.mutateAsync({ id: selectedId, status });
      setSnackbar({ message: t('billets.toast.statusUpdated'), severity: 'success' });
    } catch (error) {
      console.error(error);
      setSnackbar({ message: t('billets.toast.error'), severity: 'error' });
    } finally {
      handleCloseMenu();
    }
  };

  const handleShowHistory = (billet: Billet) => {
    setHistoryBilletId(billet.id);
    setHistoryDialogOpen(true);
    handleCloseMenu();
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" mb={2}>
        {t('pages.billets.title')}
      </Typography>
      {isLoading ? (
        <Stack alignItems="center" py={6}>
          <CircularProgress />
        </Stack>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('billets.table.barcode')}</TableCell>
              <TableCell>{t('billets.table.alloy')}</TableCell>
              <TableCell>{t('billets.table.task')}</TableCell>
              <TableCell>{t('billets.table.dimensions')}</TableCell>
              <TableCell>{t('billets.table.mass')}</TableCell>
              <TableCell>{t('billets.table.status')}</TableCell>
              <TableCell align="right">{t('common.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {billets?.map((billet) => (
              <TableRow key={billet.id}>
                <TableCell>
                  <Typography fontWeight={600}>
                    {billet.barcode ?? billet.id.substring(0, 8)}
                  </Typography>
                </TableCell>
                <TableCell>{billet.alloyType?.name ?? '—'}</TableCell>
                <TableCell>
                  <Stack spacing={0.5}>
                    <Typography variant="body2">
                      {billet.smeltingTask?.id?.substring(0, 8) ?? '—'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {billet.smeltingTask?.furnace?.name}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>
                  {billet.lengthMm} × {billet.widthMm} × {billet.heightMm} mm
                </TableCell>
                <TableCell>{billet.massKg.toLocaleString()} kg</TableCell>
                <TableCell>
                  <Chip
                    label={t(`billets.status.${billet.status}`)}
                    size="small"
                    color={getStatusColor(billet.status)}
                    sx={getStatusChipSx(billet.status)}
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton onClick={(event) => handleOpenMenu(event, billet)}>
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
      >
        <MenuItem onClick={() => selectedId && handleShowHistory(billets?.find(b => b.id === selectedId)!)}>
          <HistoryIcon fontSize="small" sx={{ mr: 1 }} />
          {t('billets.history.view')}
        </MenuItem>
        {statusOptions.map((status) => (
          <MenuItem key={status} onClick={() => handleStatusChange(status)}>
            {t(`billets.status.${status}`)}
          </MenuItem>
        ))}
      </Menu>
      <BilletHistoryDialog
        open={historyDialogOpen}
        onClose={() => {
          setHistoryDialogOpen(false);
          setHistoryBilletId(null);
        }}
        billetId={historyBilletId}
      />
      <Snackbar
        open={Boolean(snackbar)}
        autoHideDuration={4000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar?.severity ?? 'success'}
          onClose={() => setSnackbar(null)}
          sx={{ width: '100%' }}
        >
          {snackbar?.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

