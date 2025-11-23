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
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useCreateMachine } from '../hooks';
import type { CreateMachinePayload, MachineOwnershipType, MachineStatus } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  open: boolean;
  onClose: () => void;
}

type FormValues = CreateMachinePayload;

const ownershipOptions: MachineOwnershipType[] = ['OWNED', 'RENTED'];
const statusOptions: MachineStatus[] = ['AVAILABLE', 'IN_TRIP', 'MAINTENANCE'];

const defaultValues: FormValues = {
  machineType: '',
  registrationNumber: '',
  bodyLengthMm: 12000,
  bodyWidthMm: 2500,
  bodyHeightMm: 3000,
  loadCapacityKg: 20000,
  ownershipType: 'OWNED',
  status: 'AVAILABLE',
};

export const MachineFormDialog = ({ open, onClose }: Props) => {
  const createMutation = useCreateMachine();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { t } = useLocale();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      reset(defaultValues);
      setSubmitError(null);
    }
  }, [open, reset]);

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      await createMutation.mutateAsync({
        ...values,
        bodyLengthMm: Number(values.bodyLengthMm),
        bodyWidthMm: Number(values.bodyWidthMm),
        bodyHeightMm: Number(values.bodyHeightMm),
        loadCapacityKg: Number(values.loadCapacityKg),
      });
      onClose();
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to create machine';
      setSubmitError(
        Array.isArray(message) ? message.join(', ') : String(message),
      );
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('logistics.machines.dialog.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack component="form" spacing={2} id="machine-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Controller
            name="machineType"
            control={control}
            rules={{ required: 'Type is required' }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('logistics.machines.fields.type')}
                fullWidth
                size="small"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="registrationNumber"
            control={control}
            rules={{ required: 'Registration number is required' }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('logistics.machines.fields.reg')}
                fullWidth
                size="small"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="bodyLengthMm"
              control={control}
              rules={{ required: true, min: 1000 }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label={t('logistics.machines.fields.length')}
                  type="number"
                  size="small"
                  fullWidth
                  error={!!fieldState.error}
                  helperText={fieldState.error ? 'Min 1000' : undefined}
                />
              )}
            />
            <Controller
              name="bodyWidthMm"
              control={control}
              rules={{ required: true, min: 1000 }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label={t('logistics.machines.fields.width')}
                  type="number"
                  size="small"
                  fullWidth
                  error={!!fieldState.error}
                  helperText={fieldState.error ? 'Min 1000' : undefined}
                />
              )}
            />
            <Controller
              name="bodyHeightMm"
              control={control}
              rules={{ required: true, min: 1000 }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label={t('logistics.machines.fields.height')}
                  type="number"
                  size="small"
                  fullWidth
                  error={!!fieldState.error}
                  helperText={fieldState.error ? 'Min 1000' : undefined}
                />
              )}
            />
          </Stack>
          <Controller
            name="loadCapacityKg"
            control={control}
            rules={{ required: true, min: 100 }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('logistics.machines.fields.payload')}
                type="number"
                size="small"
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error ? 'Min 100 kg' : undefined}
              />
            )}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="ownershipType"
              control={control}
              render={({ field }) => (
                <TextField {...field} label={t('logistics.machines.fields.ownership')} select size="small" fullWidth>
                  {ownershipOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {t(`logistics.machines.ownership.${option}`)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField {...field} label={t('logistics.machines.fields.status')} select size="small" fullWidth>
                  {statusOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {t(`logistics.machines.status.${option}`)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="machine-form"
          variant="contained"
          disabled={isSubmitting || createMutation.isPending}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
