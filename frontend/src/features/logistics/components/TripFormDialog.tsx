import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useCreateTrip, useMachines, useTrips } from '../hooks';
import type { CreateTripPayload, TripStatus } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  open: boolean;
  onClose: () => void;
}

const statusOptions: TripStatus[] = [
  'PLANNED',
  'APPROVED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

export const TripFormDialog = ({ open, onClose }: Props) => {
  const { t } = useLocale();
  const createMutation = useCreateTrip();
  const { data: machines } = useMachines();
  const { data: trips } = useTrips();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const firstAvailableMachine = useMemo(
    () => machines?.find((m) => m.status === 'AVAILABLE')?.id ?? '',
    [machines],
  );

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { isSubmitting },
  } = useForm<CreateTripPayload>({
    defaultValues: {
      machineId: '',
      origin: '',
      destination: '',
      plannedDepartureAt: '',
      plannedArrivalAt: '',
      status: 'PLANNED',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        machineId: firstAvailableMachine,
        origin: '',
        destination: '',
        plannedDepartureAt: '',
        plannedArrivalAt: '',
        status: 'PLANNED',
      });
      setSubmitError(null);
    }
  }, [open, reset, firstAvailableMachine]);

  const validateEndAfterStart = () => {
    const start = getValues('plannedDepartureAt');
    const end = getValues('plannedArrivalAt');
    if (!start || !end) return true;
    return new Date(end) > new Date(start)
      ? true
      : t('logistics.trips.validation.endAfterStart');
  };

  const onSubmit = async (values: CreateTripPayload) => {
    setSubmitError(null);
    if (!values.machineId) {
      setSubmitError(t('logistics.trips.validation.machineRequired'));
      return;
    }
    const payload: CreateTripPayload = {
      ...values,
      plannedDepartureAt: values.plannedDepartureAt,
      plannedArrivalAt: values.plannedArrivalAt,
    };
    try {
      await createMutation.mutateAsync(payload);
      onClose();
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to create trip';
      setSubmitError(
        Array.isArray(message) ? message.join(', ') : String(message),
      );
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('logistics.trips.dialog.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack
          component="form"
          spacing={2}
          id="trip-form"
          onSubmit={handleSubmit(onSubmit)}
        >
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Controller
            name="machineId"
            control={control}
            rules={{ required: true }}
            render={({ field, fieldState }) => (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'flex-start' }}>
                <TextField
                  {...field}
                  label={t('logistics.trips.fields.machine')}
                  select
                  size="small"
                  fullWidth
                  error={!!fieldState.error}
                  helperText={fieldState.error ? t('logistics.trips.validation.machineRequired') : ''}
                >
                  {(machines ?? []).map((machine) => (
                    <MenuItem key={machine.id} value={machine.id}>
                      {machine.registrationNumber} · {machine.machineType}
                    </MenuItem>
                  ))}
                </TextField>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setSubmitError(null);
                    const startStr = getValues('plannedDepartureAt');
                    const endStr = getValues('plannedArrivalAt');
                    if (!startStr || !endStr) {
                      setSubmitError(t('logistics.trips.validation.windowRequiredForAuto'));
                      return;
                    }
                    const start = new Date(startStr);
                    const end = new Date(endStr);
                    if (!(end > start)) {
                      setSubmitError(t('logistics.trips.validation.endAfterStart') as string);
                      return;
                    }

                    const candidates = (machines ?? []).filter((machine) => {
                      if (machine.status === 'MAINTENANCE') return false;
                      const overlapping = (trips ?? []).some((trip) => {
                        if (!trip.machine || trip.machine.id !== machine.id) return false;
                        if (['CANCELLED', 'COMPLETED'].includes(trip.status)) return false;
                        const existingStart = new Date(trip.plannedDepartureAt);
                        const existingEnd = new Date(trip.plannedArrivalAt);
                        return existingStart < end && existingEnd > start;
                      });
                      return !overlapping;
                    });

                    if (!candidates.length) {
                      setSubmitError(t('logistics.trips.validation.noMachineAvailable'));
                      return;
                    }
                    field.onChange(candidates[0].id);
                  }}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  {t('logistics.trips.pickAvailable')}
                </Button>
              </Stack>
            )}
          />
          <Controller
            name="origin"
            control={control}
            rules={{ required: t('logistics.trips.validation.origin') as string }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('logistics.trips.fields.origin')}
                fullWidth
                size="small"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="destination"
            control={control}
            rules={{ required: t('logistics.trips.validation.destination') as string }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('logistics.trips.fields.destination')}
                fullWidth
                size="small"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="plannedDepartureAt"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label={t('logistics.trips.fields.departure')}
                  type="datetime-local"
                  size="small"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!fieldState.error}
                />
              )}
            />
            <Controller
              name="plannedArrivalAt"
              control={control}
              rules={{ required: true, validate: validateEndAfterStart }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label={t('logistics.trips.fields.arrival')}
                  type="datetime-local"
                  size="small"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!fieldState.error}
                  helperText={
                    typeof fieldState.error?.message === 'string'
                      ? fieldState.error.message
                      : undefined
                  }
                />
              )}
            />
          </Stack>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('logistics.trips.fields.status')}
                select
                size="small"
                fullWidth
              >
                {statusOptions.map((status) => (
                  <MenuItem key={status} value={status}>
                    {t(`logistics.trips.status.${status}`)}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="trip-form"
          variant="contained"
          disabled={isSubmitting || createMutation.isPending}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
