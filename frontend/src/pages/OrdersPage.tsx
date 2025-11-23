import { Paper, Typography } from '@mui/material';
import { SectionPage } from '../components/layout/SectionPage';
import { useLocale } from '../i18n';

const OrdersPage = () => {
  const { t } = useLocale();
  return (
    <SectionPage
      title={t('pages.orders.title')}
      description={t('pages.orders.description')}
    >
      <Paper sx={{ p: 3 }}>
        <Typography color="text.secondary">
          TODO: orders list with linkage to billets and assigned trips.
        </Typography>
      </Paper>
    </SectionPage>
  );
};

export default OrdersPage;

