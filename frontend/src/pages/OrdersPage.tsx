import { Paper, Stack, Typography, Chip, Button } from '@mui/material';
import { useState, useMemo } from 'react';
import { SectionPage } from '../components/layout/SectionPage';
import { useLocale } from '../i18n';
import { useOrders, useOrderDetails } from '../features/orders/hooks';
import { OrdersTable } from '../features/orders/components/OrdersTable';
import { OrderFormDialog } from '../features/orders/components/OrderFormDialog';
import { AssignOrderBilletsDialog } from '../features/orders/components/AssignOrderBilletsDialog';
import { AttachOrderTripsDialog } from '../features/orders/components/AttachOrderTripsDialog';
import { useBillets } from '../features/billets/hooks';
import { useTrips } from '../features/logistics/hooks';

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
            {fulfillment && (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={2}>
                <Chip label={`${t('orders.fulfillment.total')}: ${fulfillment.totalBillets}`} />
                <Chip label={`${t('orders.fulfillment.shipped')}: ${fulfillment.shippedBillets}`} />
                <Chip label={`${t('orders.fulfillment.pending')}: ${fulfillment.pendingBillets}`} />
              </Stack>
            )}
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
