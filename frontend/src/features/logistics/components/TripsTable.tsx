import {
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Stack,
  Typography,
  CircularProgress,
  Button,
  TextField,
  MenuItem,
} from '@mui/material';
import { format } from 'date-fns';
import type { Trip } from '../types';
import { useLocale } from '../../../i18n';
import { useUpdateTrip } from '../hooks';
import { useMemo } from 'react';

interface Props {
  trips?: Trip[];
  isLoading: boolean;
  onAddTrip?: () => void;
  onAssignBillets?: (trip: Trip) => void;
  onSelectTrip?: (trip: Trip) => void;
}

const formatDate = (value: string | null | undefined) =>
  value ? format(new Date(value), 'dd MMM HH:mm') : '—';

export const TripsTable = ({
  trips,
  isLoading,
  onAddTrip,
  onAssignBillets,
  onSelectTrip,
}: Props) => {
  const { t } = useLocale();
  const updateTripMutation = useUpdateTrip();

  const statusOptions = useMemo(
    () => ['PLANNED', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const,
    [],
  );

  const statusChipColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'success';
      case 'IN_PROGRESS':
        return 'info';
      case 'APPROVED':
        return 'primary';
      case 'CANCELLED':
        return 'error';
      case 'PLANNED':
      default:
        return 'default';
    }
  };

  const machineStatusChipColor = (status?: string) => {
    switch (status) {
      case 'IN_TRIP':
        return 'warning';
      case 'MAINTENANCE':
        return 'default';
      case 'AVAILABLE':
      default:
        return 'success';
    }
  };

  const handleStatusChange = (tripId: string, status: string) => {
    updateTripMutation.mutate({ id: tripId, payload: { status: status as any } });
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        gap={1}
        mb={2}
      >
        <Typography variant="h6">{t('logistics.trips.title')}</Typography>
        <Chip
          size="small"
          label={`${trips?.length ?? 0} ${t('logistics.trips.count')}`}
        />
        {onAddTrip && (
          <Button variant="contained" size="small" onClick={onAddTrip}>
            {t('logistics.trips.add')}
          </Button>
        )}
      </Stack>
      {isLoading ? (
        <Stack alignItems="center" py={4}>
          <CircularProgress />
        </Stack>
      ) : (
        <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('logistics.trips.columns.machine')}</TableCell>
                <TableCell>{t('logistics.trips.columns.route')}</TableCell>
                <TableCell>{t('logistics.trips.columns.window')}</TableCell>
                <TableCell>{t('logistics.trips.columns.status')}</TableCell>
                <TableCell>{t('logistics.trips.columns.utilization')}</TableCell>
                <TableCell>{t('logistics.trips.columns.billets')}</TableCell>
                <TableCell align="right">{t('common.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {trips?.map((trip) => (
                <TableRow
                  key={trip.id}
                  hover
                  onClick={() => onSelectTrip?.(trip)}
                  sx={{ cursor: onSelectTrip ? 'pointer' : 'default' }}
                >
                <TableCell>
                  <Typography fontWeight={600}>
                    {trip.machine?.registrationNumber}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {trip.machine?.machineType}
                  </Typography>
                  <Chip
                    size="small"
                    sx={{ mt: 0.5 }}
                    color={machineStatusChipColor(trip.machine?.status)}
                    label={
                      trip.machine?.status
                        ? t(`logistics.machines.status.${trip.machine.status}`)
                        : t('logistics.machines.status.AVAILABLE')
                    }
                  />
                  </TableCell>
                  <TableCell>
                    <Typography>{trip.origin}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      → {trip.destination}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {formatDate(trip.plannedDepartureAt)} →{' '}
                    {formatDate(trip.plannedArrivalAt)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={t(`logistics.trips.status.${trip.status}`)}
                      color={statusChipColor(trip.status)}
                      sx={{ mr: 1 }}
                    />
                    <TextField
                      select
                      size="small"
                      value={trip.status}
                      onChange={(e) => handleStatusChange(trip.id, e.target.value)}
                      sx={{ width: 150 }}
                    >
                      {statusOptions.map((status) => (
                        <MenuItem key={status} value={status}>
                          {t(`logistics.trips.status.${status}`)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    Volume {Math.round((trip.volumeUtilization ?? 0) * 100)}%
                  </Typography>
                  <Typography variant="body2">
                    Load {Math.round((trip.loadUtilization ?? 0) * 100)}%
                  </Typography>
                </TableCell>
                  <TableCell>
                    {trip.tripBillets?.length ?? 0}
                  </TableCell>
                  <TableCell align="right">
                    {onAssignBillets && (
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => onAssignBillets(trip)}
                      >
                        {t('logistics.trips.assign.button')}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      )}
    </Paper>
  );
};
