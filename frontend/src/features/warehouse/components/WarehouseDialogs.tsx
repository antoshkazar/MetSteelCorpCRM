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
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useEffect, useMemo, useState } from 'react';
import {
  useCreateWarehouse,
  useCreateWarehouseCell,
  useCreateWarehouseZone,
} from '../hooks';
import type {
  Warehouse,
  WarehouseCellStatus,
  WarehouseType,
  ZonePurpose,
} from '../types';
import { useLocale } from '../../../i18n';

interface DialogProps {
  open: boolean;
  onClose: () => void;
}

const warehouseTypes: WarehouseType[] = ['OPEN', 'COVERED'];
const zonePurposes: ZonePurpose[] = ['STORAGE', 'BUFFER', 'SHIPPING'];
const cellStatuses: WarehouseCellStatus[] = ['AVAILABLE', 'RESERVED', 'BLOCKED'];

type WarehouseFormValues = {
  name: string;
  type: WarehouseType;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  description: string;
};

type ZoneFormValues = {
  warehouseId: string;
  code: string;
  purpose: ZonePurpose;
  description: string;
  safetyParams: string;
};

type CellFormValues = {
  warehouseId: string;
  zoneId: string;
  code: string;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  maxLoadKg: number;
  status: WarehouseCellStatus;
  description: string;
};

export const CreateWarehouseDialog = ({ open, onClose }: DialogProps) => {
  const { t } = useLocale();
  const mutation = useCreateWarehouse();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<WarehouseFormValues>({
    defaultValues: {
      name: '',
      type: 'COVERED' as WarehouseType,
      lengthMm: 10000,
      widthMm: 10000,
      heightMm: 6000,
      description: '',
    },
  });

  useEffect(() => {
    if (!open) {
      reset();
      setSubmitError(null);
    }
  }, [open, reset]);

  const onSubmit = async (values: WarehouseFormValues) => {
    setSubmitError(null);
    try {
      const payload = {
        name: values.name.trim(),
        type: values.type,
        lengthMm: Number(values.lengthMm),
        widthMm: Number(values.widthMm),
        heightMm: Number(values.heightMm),
        ...(values.description?.trim() && { description: values.description.trim() }),
      };
      console.log('Creating warehouse with payload:', payload);
      await mutation.mutateAsync(payload);
      onClose();
      reset();
    } catch (error: any) {
      console.error('Failed to create warehouse', error);
      const message = error?.response?.data?.message;
      if (typeof message === 'string') {
        setSubmitError(message);
      } else if (Array.isArray(message)) {
        setSubmitError(message.join(', '));
      } else {
        setSubmitError(t('warehouse.forms.error.generic'));
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('warehouse.forms.createWarehouse.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack
          component="form"
          id="create-warehouse-form"
          spacing={2}
          onSubmit={handleSubmit(onSubmit)}
          sx={{ mt: 1 }}
        >
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Controller
            name="name"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('warehouse.forms.fields.name')}
                fullWidth
              />
            )}
          />
          <Controller
            name="type"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t('warehouse.forms.fields.type')}
                fullWidth
              >
                {warehouseTypes.map((value) => (
                  <MenuItem key={value} value={value}>
                    {t(`warehouse.type.${value}`)}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Controller
              name="lengthMm"
              control={control}
              rules={{ required: true, min: 1 }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t('warehouse.forms.fields.length')}
                  fullWidth
                />
              )}
            />
            <Controller
              name="widthMm"
              control={control}
              rules={{ required: true, min: 1 }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t('warehouse.forms.fields.width')}
                  fullWidth
                />
              )}
            />
            <Controller
              name="heightMm"
              control={control}
              rules={{ required: true, min: 1 }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t('warehouse.forms.fields.height')}
                  fullWidth
                />
              )}
            />
          </Stack>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('warehouse.forms.fields.description')}
                fullWidth
                multiline
                minRows={2}
              />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="create-warehouse-form"
          variant="contained"
          disabled={isSubmitting}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface ZoneDialogProps extends DialogProps {
  warehouses?: Warehouse[];
}

export const CreateZoneDialog = ({
  open,
  onClose,
  warehouses,
}: ZoneDialogProps) => {
  const { t } = useLocale();
  const mutation = useCreateWarehouseZone();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = useForm<ZoneFormValues>({
    defaultValues: {
      warehouseId: '',
      code: '',
      purpose: 'STORAGE' as ZonePurpose,
      description: '',
      safetyParams: '',
    },
  });

  useEffect(() => {
    if (!open) {
      reset();
      setSubmitError(null);
    }
  }, [open, reset]);

  const onSubmit = async (values: ZoneFormValues) => {
    setSubmitError(null);
    try {
      let parsedSafety: Record<string, unknown> | undefined;
      if (values.safetyParams?.trim()) {
        try {
          parsedSafety = JSON.parse(values.safetyParams);
        } catch (error) {
          setSubmitError(t('warehouse.forms.error.invalidJson'));
          return;
        }
      }

      await mutation.mutateAsync({
        warehouseId: values.warehouseId,
        payload: {
          code: values.code,
          purpose: values.purpose,
          description: values.description?.trim()
            ? values.description
            : undefined,
          safetyParams: parsedSafety,
        },
      });
      onClose();
      reset();
    } catch (error) {
      console.error('Failed to create zone', error);
      setSubmitError(t('warehouse.forms.error.generic'));
    }
  };

  const selectedWarehouseId = watch('warehouseId');

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('warehouse.forms.createZone.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack
          component="form"
          id="create-zone-form"
          spacing={2}
          onSubmit={handleSubmit(onSubmit)}
          sx={{ mt: 1 }}
        >
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Controller
            name="warehouseId"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t('warehouse.forms.fields.warehouse')}
                fullWidth
              >
                {warehouses?.map((warehouse) => (
                  <MenuItem key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="code"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('warehouse.forms.fields.zoneCode')}
                fullWidth
              />
            )}
          />
          <Controller
            name="purpose"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t('warehouse.forms.fields.zonePurpose')}
                fullWidth
              >
                {zonePurposes.map((value) => (
                  <MenuItem key={value} value={value}>
                    {t(`warehouse.zonePurpose.${value}`)}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('warehouse.forms.fields.description')}
                multiline
                minRows={2}
                fullWidth
              />
            )}
          />
          <Controller
            name="safetyParams"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('warehouse.forms.fields.safetyParams')}
                multiline
                minRows={2}
                placeholder='{"temperatureMax": 80}'
                fullWidth
              />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="create-zone-form"
          variant="contained"
          disabled={isSubmitting || !selectedWarehouseId}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface CellDialogProps extends DialogProps {
  warehouses?: Warehouse[];
}

export const CreateCellDialog = ({
  open,
  onClose,
  warehouses,
}: CellDialogProps) => {
  const { t } = useLocale();
  const mutation = useCreateWarehouseCell();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = useForm<CellFormValues>({
    defaultValues: {
      warehouseId: '',
      zoneId: '',
      code: '',
      lengthMm: 2000,
      widthMm: 2000,
      heightMm: 2000,
      maxLoadKg: 1000,
      status: 'AVAILABLE' as WarehouseCellStatus,
      description: '',
    },
  });

  useEffect(() => {
    if (!open) {
      reset();
      setSubmitError(null);
    }
  }, [open, reset]);

  const watchWarehouseId = useWatch({ control, name: 'warehouseId' });
  const watchZoneId = useWatch({ control, name: 'zoneId' });

  const zones = useMemo(() => {
    if (!warehouses || !watchWarehouseId) return [];
    const warehouse = warehouses.find((w) => w.id === watchWarehouseId);
    return warehouse?.zones ?? [];
  }, [warehouses, watchWarehouseId]);

  const onSubmit = async (values: CellFormValues) => {
    setSubmitError(null);
    try {
      const payload = {
        code: values.code.trim(),
        lengthMm: Math.floor(Number(values.lengthMm)),
        widthMm: Math.floor(Number(values.widthMm)),
        heightMm: Math.floor(Number(values.heightMm)),
        maxLoadKg: Number(values.maxLoadKg),
        status: values.status,
        ...(values.description?.trim() && { description: values.description.trim() }),
      };
      console.log('Creating cell with payload:', { zoneId: values.zoneId, payload });
      await mutation.mutateAsync({
        zoneId: values.zoneId,
        payload,
      });
      onClose();
      reset();
    } catch (error: any) {
      console.error('Failed to create cell', error);
      const message = error?.response?.data?.message;
      if (typeof message === 'string') {
        setSubmitError(message);
      } else if (Array.isArray(message)) {
        setSubmitError(message.join(', '));
      } else {
        setSubmitError(t('warehouse.forms.error.generic'));
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('warehouse.forms.createCell.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack
          component="form"
          id="create-cell-form"
          spacing={2}
          onSubmit={handleSubmit(onSubmit)}
          sx={{ mt: 1 }}
        >
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Controller
            name="warehouseId"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t('warehouse.forms.fields.warehouse')}
                fullWidth
              >
                {warehouses?.map((warehouse) => (
                  <MenuItem key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="zoneId"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t('warehouse.forms.fields.zone')}
                fullWidth
                disabled={!watchWarehouseId}
              >
                {zones.map((zone) => (
                  <MenuItem key={zone.id} value={zone.id}>
                    {zone.code}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="code"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('warehouse.forms.fields.cellCode')}
                fullWidth
              />
            )}
          />
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Controller
              name="lengthMm"
              control={control}
              rules={{ required: true, min: 1 }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t('warehouse.forms.fields.length')}
                  fullWidth
                />
              )}
            />
            <Controller
              name="widthMm"
              control={control}
              rules={{ required: true, min: 1 }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t('warehouse.forms.fields.width')}
                  fullWidth
                />
              )}
            />
            <Controller
              name="heightMm"
              control={control}
              rules={{ required: true, min: 1 }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label={t('warehouse.forms.fields.height')}
                  fullWidth
                />
              )}
            />
          </Stack>
          <Controller
            name="maxLoadKg"
            control={control}
            rules={{ required: true, min: 1 }}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label={t('warehouse.forms.fields.maxLoad')}
                fullWidth
              />
            )}
          />
          <Controller
            name="status"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label={t('warehouse.forms.fields.cellStatus')}
                fullWidth
              >
                {cellStatuses.map((status) => (
                  <MenuItem key={status} value={status}>
                    {t(`warehouse.cell.status.${status}`)}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('warehouse.forms.fields.description')}
                fullWidth
                multiline
                minRows={2}
              />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="create-cell-form"
          variant="contained"
          disabled={isSubmitting || !watchZoneId}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

