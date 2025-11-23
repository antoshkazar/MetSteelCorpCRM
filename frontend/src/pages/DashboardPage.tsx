import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SectionPage } from '../components/layout/SectionPage';
import { useLocale } from '../i18n';
import { useDashboardSummary, useOrdersPipeline } from '../features/dashboard/hooks';

const DashboardPage = () => {
  const { t } = useLocale();
  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useDashboardSummary();
  const {
    data: pipeline,
    isLoading: isPipelineLoading,
    isError: isPipelineError,
  } = useOrdersPipeline();

  const isLoading = isSummaryLoading || isPipelineLoading;
  const isError = isSummaryError || isPipelineError;

  // Map backend metrics to small KPI cards
  const kpis = summary
    ? [
        {
          label: t('smelting.furnaces.title'),
          value: summary.furnaces.activeFurnaces,
          helper: t('pages.dashboard.kpi.activeFurnaces'),
        },
        {
          label: t('smelting.tasks.title'),
          value: summary.smeltingTasks.inProgressCount,
          helper: t('pages.dashboard.kpi.tasksInProgress'),
        },
        {
          label: t('pages.warehouse.title'),
          value: `${Math.round(summary.warehouse.overallVolumeUtilization * 100)}%`,
          helper: t('pages.dashboard.kpi.warehouseVolume'),
        },
        {
          label: t('pages.warehouse.title'),
          value: `${Math.round(summary.warehouse.overallLoadUtilization * 100)}%`,
          helper: t('pages.dashboard.kpi.warehouseLoad'),
        },
        {
          label: t('pages.logistics.title'),
          value: summary.logistics.plannedTripsToday,
          helper: t('pages.dashboard.kpi.tripsToday'),
        },
        {
          label: t('pages.orders.title'),
          value: summary.orders.newOrdersCount,
          helper: t('pages.dashboard.kpi.newOrders'),
        },
      ]
    : [];

  const furnaceUtilizationChartData =
    summary?.furnaces.utilizationByFurnace.map((item) => ({
      name: item.furnaceName,
      utilizationPct: Math.round(item.utilizationRatio * 100),
    })) ?? [];

  const ordersPipelineChartData =
    pipeline?.items.map((item) => ({
      status: item.status,
      count: item.count,
    })) ?? [];

  const smeltingTimelineData = summary
    ? [
        {
          label: t('pages.dashboard.timeline.planned'),
          value: summary.smeltingTasks.plannedTodayCount,
        },
        {
          label: t('pages.dashboard.timeline.inProgress'),
          value: summary.smeltingTasks.inProgressCount,
        },
        {
          label: t('pages.dashboard.timeline.completed'),
          value: summary.smeltingTasks.completedLast24hCount,
        },
      ]
    : [];

  return (
    <SectionPage
      title={t('pages.dashboard.title')}
      description={t('pages.dashboard.description')}
    >
      {isLoading && (
        <Stack alignItems="center" py={6}>
          <CircularProgress />
        </Stack>
      )}
      {!isLoading && isError && (
        <Alert severity="error">
          {t('pages.dashboard.errorLoading')}
        </Alert>
      )}
      {!isLoading && !isError && summary && (
        <Stack spacing={3}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
              },
              gap: 2,
            }}
          >
            {kpis.map((kpi) => (
              <Card key={kpi.helper} variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    {kpi.helper}
                  </Typography>
                  <Typography variant="h4">{kpi.value}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kpi.label}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 2,
            }}
          >
            <Card sx={{ height: 320 }}>
              <CardContent sx={{ height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('pages.dashboard.furnaceUtilization')}
                </Typography>
                <Box sx={{ height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={furnaceUtilizationChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis tickFormatter={(v) => `${v}%`} />
                      <Tooltip formatter={(v: number) => `${v}%`} />
                      <Bar dataKey="utilizationPct" fill="#1976d2" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ height: 320 }}>
              <CardContent sx={{ height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('pages.dashboard.smeltingTimeline')}
                </Typography>
                <Box sx={{ height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={smeltingTimelineData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#9c27b0" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Box>

          <Card sx={{ height: 320 }}>
            <CardContent sx={{ height: '100%' }}>
              <Typography variant="h6" gutterBottom>
                {t('pages.dashboard.ordersPipeline')}
              </Typography>
              <Box sx={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ordersPipelineChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#ff9800" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Stack>
      )}
    </SectionPage>
  );
};

export default DashboardPage;

