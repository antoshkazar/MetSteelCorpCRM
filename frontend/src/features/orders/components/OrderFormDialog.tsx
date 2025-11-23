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
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../i18n';
import { useCreateOrder, useUpdateOrder } from '../hooks';
import type { ClientOrder, CreateOrderPayload, OrderStatus, PaymentStatus } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  order?: ClientOrder;
}

const statusOptions: OrderStatus[] = ['NEW', 'PLANNED', 'IN_PROGRESS', 'SHIPPED', 'CANCELLED'];
const paymentOptions: PaymentStatus[] = ['UNPAID', 'PARTIALLY_PAID', 'PAID'];

export const OrderFormDialog = ({ open, onClose, order }: Props) => {
  const { t } = useLocale();
  const createMutation = useCreateOrder();
  const updateMutation = useUpdateOrder();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEdit = !!order;

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<CreateOrderPayload>({
    defaultValues: {
      clientName: '',
      clientCompany: '',
      contactInfo: '',
      requestedProducts: '',
      desiredShipmentDate: '',
      status: 'NEW',
      paymentStatus: 'UNPAID',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        clientName: order?.clientName ?? '',
        clientCompany: order?.clientCompany ?? '',
        contactInfo: order?.contactInfo ?? '',
        requestedProducts: order?.requestedProducts ?? '',
        desiredShipmentDate: order?.desiredShipmentDate ?? '',
        status: order?.status ?? 'NEW',
        paymentStatus: order?.paymentStatus ?? 'UNPAID',
      });
      setSubmitError(null);
    }
  }, [open, reset, order]);

  const onSubmit = async (values: CreateOrderPayload) => {
    setSubmitError(null);
    try {
      if (isEdit && order) {
        await updateMutation.mutateAsync({ id: order.id, payload: values });
      } else {
        await createMutation.mutateAsync(values);
      }
      onClose();
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to save order';
      setSubmitError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isEdit ? t('orders.dialog.editTitle') : t('orders.dialog.createTitle')}
      </DialogTitle>
      <DialogContent dividers>
        <Stack component="form" spacing={2} id="order-form" onSubmit={handleSubmit(onSubmit)}>
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Controller
            name="clientName"
            control={control}
            rules={{ required: t('orders.validation.clientName') as string }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('orders.fields.clientName')}
                fullWidth
                size="small"
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="clientCompany"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('orders.fields.clientCompany')}
                fullWidth
                size="small"
              />
            )}
          />
          <Controller
            name="contactInfo"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('orders.fields.contact')}
                fullWidth
                size="small"
                multiline
                minRows={2}
              />
            )}
          />
          <Controller
            name="requestedProducts"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('orders.fields.requestedProducts')}
                fullWidth
                size="small"
                multiline
                minRows={2}
              />
            )}
          />
          <Controller
            name="desiredShipmentDate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('orders.fields.desiredShipment')}
                type="date"
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            )}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField {...field} label={t('orders.fields.status')} select size="small" fullWidth>
                  {statusOptions.map((status) => (
                    <MenuItem key={status} value={status}>
                      {t(`orders.status.${status}`)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="paymentStatus"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t('orders.fields.paymentStatus')}
                  select
                  size="small"
                  fullWidth
                >
                  {paymentOptions.map((status) => (
                    <MenuItem key={status} value={status}>
                      {t(`orders.payment.${status}`)}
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
          form="order-form"
          variant="contained"
          disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
