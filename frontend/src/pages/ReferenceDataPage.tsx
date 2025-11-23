import { Paper, Typography } from '@mui/material';
import { SectionPage } from '../components/layout/SectionPage';
import { useLocale } from '../i18n';

const ReferenceDataPage = () => {
  const { t } = useLocale();
  return (
    <SectionPage
      title={t('pages.reference.title')}
      description={t('pages.reference.description')}
    >
      <Paper sx={{ p: 3 }}>
        <Typography color="text.secondary">
          TODO: CRUD forms for reference lists with optimistic updates via React
          Query.
        </Typography>
      </Paper>
    </SectionPage>
  );
};

export default ReferenceDataPage;

