import { Paper, Typography } from '@mui/material';
import { SectionPage } from '../components/layout/SectionPage';
import { useLocale } from '../i18n';

const LogisticsPage = () => {
  const { t } = useLocale();
  return (
    <SectionPage
      title={t('pages.logistics.title')}
      description={t('pages.logistics.description')}
    >
      <Paper sx={{ p: 3 }}>
        <Typography color="text.secondary">
          TODO: machine/trip management tables with React Query integrations.
        </Typography>
      </Paper>
    </SectionPage>
  );
};

export default LogisticsPage;

