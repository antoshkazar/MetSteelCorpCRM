import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  CircularProgress,
} from '@mui/material';
import { useState } from 'react';
import type { Billet } from '../../billets/types';
import type { Machine, LoadingSuggestionResponse, LoadingSortMode } from '../types';
import { useLoadingSuggestion, useMachineTypes } from '../hooks';
import { useLocale } from '../../../i18n';

interface Props {
  billets?: Billet[];
  machines?: Machine[];
  isBilletsLoading: boolean;
}

export const LoadingSuggestionPanel = ({
  billets,
  machines,
  isBilletsLoading,
}: Props) => {
  const { t } = useLocale();
  const [selectedBillets, setSelectedBillets] = useState<string[]>([]);
  const [machineType, setMachineType] = useState<string>('');
  const [machineId, setMachineId] = useState<string>('');
  const [sortBy, setSortBy] = useState<LoadingSortMode>('VOLUME');
  const [result, setResult] = useState<LoadingSuggestionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mutation = useLoadingSuggestion();

  const machineTypes = useMachineTypes(machines);

  const handleToggleBillet = (id: string) => {
    setSelectedBillets((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id],
    );
  };

  const handleRun = async () => {
    setError(null);
    setResult(null);
    if (!selectedBillets.length) {
      setError('Select at least one billet');
      return;
    }
    try {
      const payload = {
        billetIds: selectedBillets,
        ...(machineId ? { machineIds: [machineId] } : {}),
        ...(machineType ? { machineTypes: [machineType] } : {}),
        sortBy,
      };
      const data = await mutation.mutateAsync(payload);
      setResult(data);
    } catch (err: any) {
      console.error(err);
      const rawMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message;
      const normalized =
        typeof rawMessage === 'string'
          ? rawMessage
          : Array.isArray(rawMessage)
            ? rawMessage.join(', ')
            : rawMessage
              ? JSON.stringify(rawMessage)
              : t('logistics.loading.error');
      setError(normalized);
    }
  };

  const unassigned = result?.unassignedBillets ?? [];

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h6">{t('logistics.loading.title')}</Typography>
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <FormControl fullWidth size="small">
            <InputLabel>{t('logistics.loading.machineType')}</InputLabel>
            <Select
              label={t('logistics.loading.machineType')}
              value={machineType}
              onChange={(e) => {
                setMachineType(e.target.value);
                setMachineId('');
              }}
            >
              <MenuItem value="">
                <em>Any</em>
              </MenuItem>
              {machineTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth size="small">
            <InputLabel>{t('logistics.loading.machine')}</InputLabel>
            <Select
              label={t('logistics.loading.machine')}
              value={machineId}
              onChange={(e) => {
                setMachineId(e.target.value);
                setMachineType('');
              }}
            >
              <MenuItem value="">
                <em>Any</em>
              </MenuItem>
              {machines?.map((machine) => (
                <MenuItem key={machine.id} value={machine.id}>
                  {machine.registrationNumber} · {machine.machineType}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth size="small">
            <InputLabel>{t('logistics.loading.sortBy')}</InputLabel>
            <Select
              label={t('logistics.loading.sortBy')}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as LoadingSortMode)}
            >
              <MenuItem value="VOLUME">
                {t('logistics.loading.sortByVolume')}
              </MenuItem>
              <MenuItem value="MASS">{t('logistics.loading.sortByMass')}</MenuItem>
            </Select>
          </FormControl>
        </Stack>
        <Box>
          <Typography variant="subtitle1" mb={1}>
            {t('logistics.loading.selectBillets')}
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
                  <TableCell align="right">{t('billets.table.mass')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {billets?.map((billet) => (
                  <TableRow key={billet.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedBillets.includes(billet.id)}
                        onChange={() => handleToggleBillet(billet.id)}
                      />
                    </TableCell>
                    <TableCell>{billet.barcode ?? billet.id.slice(0, 8)}</TableCell>
                    <TableCell>{billet.status}</TableCell>
                    <TableCell align="right">
                      {billet.massKg?.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Box>
        <Button
          variant="contained"
          onClick={handleRun}
          disabled={mutation.isPending}
        >
          {t('logistics.loading.run')}
        </Button>

        {mutation.isPending && (
          <Stack alignItems="center" py={3}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary" mt={1}>
              {t('logistics.loading.running')}
            </Typography>
          </Stack>
        )}

        {result && (
          <Stack spacing={2}>
            <Typography variant="subtitle1">
              {t('logistics.loading.proposedTrips')}
            </Typography>
            {result.proposedTrips.length === 0 && (
              <Typography color="text.secondary">
                {t('logistics.loading.noProposals')}
              </Typography>
            )}
            {result.proposedTrips.map((trip) => (
              <Paper key={trip.machineId} variant="outlined" sx={{ p: 2 }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  justifyContent="space-between"
                >
                  <Box>
                    <Typography fontWeight={600}>
                      {trip.registrationNumber}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {trip.machineType}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2">
                      {t('logistics.loading.volumeUtil', {
                        value: Math.round(trip.volumeUtilization * 100),
                      })}
                    </Typography>
                    <Typography variant="body2">
                      {t('logistics.loading.loadUtil', {
                        value: Math.round(trip.loadUtilization * 100),
                      })}
                    </Typography>
                  </Box>
                </Stack>
                <Typography variant="body2" mt={1}>
                  {t('logistics.loading.billets')}: {trip.billets.map((b) => b.billetId).join(', ')}
                </Typography>
              </Paper>
            ))}
            {unassigned.length > 0 && (
              <Alert severity="warning">
                {t('logistics.loading.unassigned')}:{' '}
                {unassigned.map((u) => u.billetId).join(', ')}
              </Alert>
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};
