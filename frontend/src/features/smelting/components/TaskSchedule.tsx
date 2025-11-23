import {
  Paper,
  Stack,
  Typography,
  Chip,
  Box,
  useTheme,
} from '@mui/material';
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  CartesianGrid,
  Cell,
} from 'recharts';
import { differenceInMinutes, format, min } from 'date-fns';
import { useMemo } from 'react';
import type { SmeltingTask, SmeltingTaskStatus } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  tasks?: SmeltingTask[];
}

interface ChartItem {
  id: string;
  label: string;
  startLabel: string;
  startOffset: number;
  duration: number;
  color: string;
  status: SmeltingTaskStatus;
  furnaceName?: string;
  conflict?: boolean;
}

const statusColors: Record<SmeltingTaskStatus, string> = {
  PLANNED: '#9e9e9e',
  IN_PROGRESS: '#0288d1',
  COMPLETED: '#2e7d32',
  CANCELLED: '#d32f2f',
};

export const TaskSchedule = ({ tasks }: Props) => {
  const { t } = useLocale();
  const theme = useTheme();

  const { chartData, minDate } = useMemo(() => {
    if (!tasks?.length) return { chartData: [] as ChartItem[], minDate: new Date() };
    const startTimes = tasks.map((task) => new Date(task.plannedStartAt));
    const minDateValue = min(startTimes);

    const conflicts = new Set<string>();
    const byFurnace = new Map<string, SmeltingTask[]>();
    tasks.forEach((task) => {
      const key = task.furnaceId ?? task.furnace?.id ?? 'unknown';
      const list = byFurnace.get(key) ?? [];
      list.push(task);
      byFurnace.set(key, list);
    });
    byFurnace.forEach((list) => {
      const sorted = list.sort(
        (a, b) =>
          new Date(a.plannedStartAt).getTime() -
          new Date(b.plannedStartAt).getTime(),
      );
      for (let i = 1; i < sorted.length; i += 1) {
        const prevEnd = new Date(sorted[i - 1].plannedEndAt).getTime();
        const currentStart = new Date(sorted[i].plannedStartAt).getTime();
        if (currentStart < prevEnd) {
          conflicts.add(sorted[i].id);
          conflicts.add(sorted[i - 1].id);
        }
      }
    });

    const chartDataResult = tasks
      .map((task) => {
        const start = new Date(task.plannedStartAt);
        const end = new Date(task.plannedEndAt);
        return {
          id: task.id,
          label: `${task.furnace?.name ?? ''} · ${
            task.alloyType?.name ?? ''
          }`,
          startLabel: `${format(start, 'dd MMM HH:mm')} → ${format(end, 'HH:mm')}`,
          startOffset: differenceInMinutes(start, minDateValue),
          duration: Math.max(differenceInMinutes(end, start), 1),
          color: statusColors[task.status],
          status: task.status,
          furnaceName: task.furnace?.name,
          conflict: conflicts.has(task.id),
        };
      })
      .sort((a, b) => a.startOffset - b.startOffset);
    return { chartData: chartDataResult, minDate: minDateValue };
  }, [tasks]);

  const maxMinutes = useMemo(() => {
    if (!chartData.length) return 60;
    return Math.max(...chartData.map((item) => item.startOffset + item.duration));
  }, [chartData]);

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        mb={2}
        gap={2}
      >
        <Box>
          <Typography variant="h5">{t('smelting.schedule.title')}</Typography>
          <Typography color="text.secondary">
            {t('smelting.schedule.subtitle')}
          </Typography>
        </Box>
        <Stack direction="row" gap={1} flexWrap="wrap">
          {Object.entries(statusColors).map(([status, color]) => (
            <Chip
              key={status}
              label={t(`smelting.tasks.status.${status}`)}
              size="small"
              sx={{ backgroundColor: color, color: '#fff' }}
            />
          ))}
        </Stack>
      </Stack>
      <Box height={360}>
        {chartData.length === 0 ? (
          <Stack alignItems="center" justifyContent="center" height="100%">
            <Typography color="text.secondary">
              {t('smelting.schedule.empty')}
            </Typography>
          </Stack>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              layout="vertical"
              margin={{ top: 16, right: 24, bottom: 16, left: 120 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                domain={[0, maxMinutes]}
                tickFormatter={(value) => {
                  if (!minDate) return `${Math.round(value / 60)}h`;
                  const date = new Date(minDate.getTime() + value * 60 * 1000);
                  return format(date, 'dd.MM HH:mm');
                }}
              />
              <YAxis
                dataKey="label"
                type="category"
                width={120}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, _name, props) => {
                  if (props.dataKey === 'duration') {
                    return [
                      `${props.payload.startLabel}`,
                      t(`smelting.tasks.status.${props.payload.status}`),
                    ];
                  }
                  return value as string;
                }}
              />
              <Bar
                dataKey="startOffset"
                stackId="time"
                fill="transparent"
                isAnimationActive={false}
              />
              <Bar
                dataKey="duration"
                stackId="time"
                radius={4}
                isAnimationActive={false}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={entry.color}
                    stroke={
                      entry.status === 'CANCELLED' || entry.conflict
                        ? theme.palette.error.dark
                        : undefined
                    }
                    strokeWidth={
                      entry.status === 'CANCELLED' || entry.conflict ? 2 : 1
                    }
                  />
                ))}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </Box>
    </Paper>
  );
};

