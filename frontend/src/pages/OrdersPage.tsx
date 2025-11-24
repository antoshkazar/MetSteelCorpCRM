import {
  Paper,
  Stack,
  Typography,
  Chip,
  Button,
  IconButton,
  Divider,
  MenuItem,
  TextField,
} from '@mui/material';
import { useState, useMemo } from 'react';
import { SectionPage } from '../components/layout/SectionPage';
import { useLocale } from '../i18n';
import {
  useOrders,
  useOrderDetails,
  useUpdateOrder,
  useRemoveOrderBillet,
  useDetachOrderTrip,
} from '../features/orders/hooks';
import { OrdersTable } from '../features/orders/components/OrdersTable';
import { OrderFormDialog } from '../features/orders/components/OrderFormDialog';
import { AssignOrderBilletsDialog } from '../features/orders/components/AssignOrderBilletsDialog';
import { AttachOrderTripsDialog } from '../features/orders/components/AttachOrderTripsDialog';
import { useBillets } from '../features/billets/hooks';
import { useTrips } from '../features/logistics/hooks';
import CloseIcon from '@mui/icons-material/Close';
import type { OrderStatus, PaymentStatus } from '../features/orders/types';

const OrdersPage = () => {
  const { t } = useLocale();
  const { data: orders } = useOrders();
  const { data: billets } = useBillets({ status: 'ON_WAREHOUSE' });
  const { data: trips } = useTrips();
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [formOrderId, setFormOrderId] = useState<string | undefined>();
  const [assignOpen, setAssignOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const updateOrder = useUpdateOrder();
  const removeBillet = useRemoveOrderBillet();
  const detachTrip = useDetachOrderTrip();

  const selectedOrder = useMemo(
    () => orders?.find((o) => o.id === selectedOrderId),
    [orders, selectedOrderId],
  );
  const { data: details } = useOrderDetails(selectedOrderId);

  const fulfillment = details?.fulfillment;

  return (
    <SectionPage
      title={t('pages.orders.title')}
      description={t('pages.orders.description')}
    >
      <Stack spacing={3}>
        <OrdersTable
          orders={orders}
          selectedId={selectedOrderId}
          onSelect={setSelectedOrderId}
          onCreate={() => {
            setFormOrderId(undefined);
            setFormOpen(true);
          }}
          onEdit={(order) => {
            setFormOrderId(order.id);
            setFormOpen(true);
          }}
        />

        {details && selectedOrder && (
          <Paper sx={{ p: 3 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={2}
            >
              <Stack spacing={1}>
                <Typography variant="h6">
                  {t('orders.details.title')}: {selectedOrder.clientName}
                </Typography>
                <Typography color="text.secondary">
                  {selectedOrder.clientCompany}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedOrder.contactInfo}
                </Typography>
              </Stack>
              {fulfillment && (
                <Chip
                  label={t(`orders.fulfillment.${fulfillment.status}`)}
                  color={
                    fulfillment.status === 'FULFILLED'
                      ? 'success'
                      : fulfillment.status === 'READY_FOR_SHIPMENT'
                        ? 'info'
                        : fulfillment.status === 'PARTIAL'
                          ? 'warning'
                          : 'default'
                  }
                />
              )}
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} mt={2}>
              <Button variant="outlined" onClick={() => setAssignOpen(true)}>
                {t('orders.assign.action')}
              </Button>
              <Button variant="outlined" onClick={() => setAttachOpen(true)}>
                {t('orders.attach.action')}
              </Button>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={2}>
              <TextField
                select
                size="small"
                label={t('orders.fields.status')}
                value={selectedOrder.status}
                onChange={(e) =>
                  updateOrder.mutate({
                    id: selectedOrder.id,
                    payload: { status: e.target.value as OrderStatus },
                  })
                }
                sx={{ minWidth: 200 }}
              >
                {(['NEW', 'PLANNED', 'IN_PROGRESS', 'SHIPPED', 'CANCELLED'] as OrderStatus[]).map(
                  (status) => (
                    <MenuItem key={status} value={status}>
                      {t(`orders.status.${status}`)}
                    </MenuItem>
                  ),
                )}
              </TextField>
              <TextField
                select
                size="small"
                label={t('orders.fields.paymentStatus')}
                value={selectedOrder.paymentStatus ?? 'UNPAID'}
                onChange={(e) =>
                  updateOrder.mutate({
                    id: selectedOrder.id,
                    payload: { paymentStatus: e.target.value as PaymentStatus },
                  })
                }
                sx={{ minWidth: 200 }}
              >
                {(['UNPAID', 'PARTIALLY_PAID', 'PAID'] as PaymentStatus[]).map((status) => (
                  <MenuItem key={status} value={status}>
                    {t(`orders.payment.${status}`)}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            {fulfillment && (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={2}>
                <Chip label={`${t('orders.fulfillment.total')}: ${fulfillment.totalBillets}`} />
                <Chip label={`${t('orders.fulfillment.shipped')}: ${fulfillment.shippedBillets}`} />
                <Chip label={`${t('orders.fulfillment.pending')}: ${fulfillment.pendingBillets}`} />
              </Stack>
            )}
            <Divider sx={{ my: 3 }} />
            <Typography variant="subtitle1" gutterBottom>
              {t('orders.details.billets')}
            </Typography>
            <Stack spacing={1}>
              {(details.billets ?? []).map((billet) => (
                <Stack
                  key={billet.id}
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ border: '1px solid', borderColor: 'divider', p: 1, borderRadius: 1 }}
                >
                  <Typography sx={{ flex: 1 }}>
                    {billet.barcode ?? billet.id.slice(0, 8)}
                  </Typography>
                  <Chip size="small" label={t(`billets.status.${billet.status}`)} />
                  <Typography variant="body2" color="text.secondary">
                    {billet.massKg?.toLocaleString()} kg
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() =>
                      removeBillet.mutate({ id: selectedOrder.id, billetId: billet.id })
                    }
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              ))}
              {details.billets?.length === 0 && (
                <Typography color="text.secondary">
                  {t('orders.details.noBillets')}
                </Typography>
              )}
            </Stack>
            <Divider sx={{ my: 3 }} />
            <Typography variant="subtitle1" gutterBottom>
              {t('orders.details.trips')}
            </Typography>
            <Stack spacing={1}>
              {(details.trips ?? []).map((trip) => (
                <Stack
                  key={trip.id}
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ border: '1px solid', borderColor: 'divider', p: 1, borderRadius: 1 }}
                >
                  <Typography sx={{ flex: 1 }}>
                    {trip.origin} → {trip.destination}
                  </Typography>
                  <Chip size="small" label={t(`logistics.trips.status.${trip.status}`)} />
                  <IconButton
                    size="small"
                    onClick={() =>
                      detachTrip.mutate({ id: selectedOrder.id, tripId: trip.id })
                    }
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              ))}
              {details.trips?.length === 0 && (
                <Typography color="text.secondary">{t('orders.details.noTrips')}</Typography>
              )}
            </Stack>
          </Paper>
        )}
      </Stack>

      <OrderFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        order={orders?.find((o) => o.id === formOrderId)}
      />
      <AssignOrderBilletsDialog
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        order={selectedOrder ?? null}
        billets={billets}
      />
      <AttachOrderTripsDialog
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
        order={selectedOrder ?? null}
        trips={trips}
      />
    </SectionPage>
  );
};

export default OrdersPage;
