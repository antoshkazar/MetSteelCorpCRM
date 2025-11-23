import {
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { ClientOrder } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  orders?: ClientOrder[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onEdit: (order: ClientOrder) => void;
}

export const OrdersTable = ({
  orders,
  selectedId,
  onSelect,
  onCreate,
  onEdit,
}: Props) => {
  const { t } = useLocale();
  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        gap={1}
        mb={2}
      >
        <Typography variant="h6">{t('orders.title')}</Typography>
        <Button variant="contained" size="small" onClick={onCreate}>
          {t('orders.create')}
        </Button>
      </Stack>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('orders.columns.client')}</TableCell>
            <TableCell>{t('orders.columns.products')}</TableCell>
            <TableCell>{t('orders.columns.shipDate')}</TableCell>
            <TableCell>{t('orders.columns.status')}</TableCell>
            <TableCell>{t('orders.columns.payment')}</TableCell>
            <TableCell align="right">{t('common.actions')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders?.map((order) => (
            <TableRow
              key={order.id}
              hover
              selected={order.id === selectedId}
              onClick={() => onSelect(order.id)}
              sx={{ cursor: 'pointer' }}
            >
              <TableCell>
                <Typography fontWeight={600}>{order.clientName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {order.clientCompany}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {order.requestedProducts ?? '—'}
                </Typography>
              </TableCell>
              <TableCell>
                {order.desiredShipmentDate
                  ? new Date(order.desiredShipmentDate).toLocaleDateString()
                  : '—'}
              </TableCell>
              <TableCell>
                <Chip
                  size="small"
                  label={t(`orders.status.${order.status}`)}
                  color={
                    order.status === 'SHIPPED'
                      ? 'success'
                      : order.status === 'IN_PROGRESS'
                        ? 'info'
                        : order.status === 'CANCELLED'
                          ? 'error'
                          : 'default'
                  }
                />
              </TableCell>
              <TableCell>
                <Chip
                  size="small"
                  label={t(`orders.payment.${order.paymentStatus ?? 'UNPAID'}`)}
                  color={
                    order.paymentStatus === 'PAID'
                      ? 'success'
                      : order.paymentStatus === 'PARTIALLY_PAID'
                        ? 'warning'
                        : 'default'
                  }
                />
              </TableCell>
              <TableCell align="right">
                <Button size="small" onClick={(e) => { e.stopPropagation(); onEdit(order); }}>
                  {t('orders.edit')}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
};
