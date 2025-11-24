import {
  Paper,
  Stack,
  Typography,
  Chip,
  Box,
  useTheme,
  IconButton,
  Popover,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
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
import { 
  differenceInMinutes, 
  format, 
  startOfWeek, 
  endOfWeek, 
  addWeeks, 
  subWeeks,
  isWithinInterval,
} from 'date-fns';
import { useMemo, useState } from 'react';
import type { SmeltingTask, SmeltingTaskStatus } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  tasks?: SmeltingTask[];
}

interface ChartItem {
  id: string;
  label: string;
  plannedLabel: string;
  startOffset: number;
  duration: number;
  color: string;
  status: SmeltingTaskStatus;
  furnaceName?: string;
  conflict?: boolean;
  responsibleUser?: string;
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

  // Определяем начальную неделю - неделя с первой задачей или текущая неделя
  const initialWeekStart = useMemo(() => {
    if (!tasks?.length) return startOfWeek(new Date(), { weekStartsOn: 1 });
    const firstTask = tasks
      .map((task) => {
        const date = new Date(task.plannedStartAt);
        return Number.isNaN(date.getTime()) ? null : date;
      })
      .filter((date): date is Date => !!date)
      .sort((a, b) => a.getTime() - b.getTime())[0];
    return firstTask ? startOfWeek(firstTask, { weekStartsOn: 1 }) : startOfWeek(new Date(), { weekStartsOn: 1 });
  }, [tasks]);

  const [currentWeekStart, setCurrentWeekStart] = useState(initialWeekStart);
  const [calendarAnchor, setCalendarAnchor] = useState<HTMLButtonElement | null>(null);

  // Вычисляем границы текущей недели
  const weekStart = useMemo(() => startOfWeek(currentWeekStart, { weekStartsOn: 1 }), [currentWeekStart]);
  const weekEnd = useMemo(() => endOfWeek(currentWeekStart, { weekStartsOn: 1 }), [currentWeekStart]);

  // Фильтруем задачи, которые пересекаются с текущей неделей
  const weekTasks = useMemo(() => {
    if (!tasks?.length) return [];
    return tasks.filter((task) => {
      const taskStart = new Date(task.plannedStartAt);
      const taskEnd = new Date(task.plannedEndAt);
      // Задача попадает в неделю, если она начинается или заканчивается в этой неделе, или полностью в ней
      return (
        isWithinInterval(taskStart, { start: weekStart, end: weekEnd }) ||
        isWithinInterval(taskEnd, { start: weekStart, end: weekEnd }) ||
        (taskStart <= weekStart && taskEnd >= weekEnd)
      );
    });
  }, [tasks, weekStart, weekEnd]);

  const handlePreviousWeek = () => {
    setCurrentWeekStart((prev) => subWeeks(prev, 1));
  };

  const handleNextWeek = () => {
    setCurrentWeekStart((prev) => addWeeks(prev, 1));
  };

  const handleOpenCalendar = (event: React.MouseEvent<HTMLButtonElement>) => {
    setCalendarAnchor(event.currentTarget);
  };

  const handleCloseCalendar = () => {
    setCalendarAnchor(null);
  };

  const handleDateSelect = (date: Date | null) => {
    if (!date) return;
    const weekStart = startOfWeek(date, { weekStartsOn: 1 });
    setCurrentWeekStart(weekStart);
    handleCloseCalendar();
  };

  const { chartData, minDate } = useMemo(() => {
    if (!weekTasks.length) {
      return { 
        chartData: [] as ChartItem[], 
        minDate: weekStart,
      };
    }
    const minDateValue = weekStart;

    const conflicts = new Set<string>();
    const byFurnace = new Map<string, SmeltingTask[]>();
    weekTasks.forEach((task) => {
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

    const chartDataResult = weekTasks
      .map((task) => {
        const plannedStart = new Date(task.plannedStartAt);
        const plannedEnd = new Date(task.plannedEndAt);
        const actualStart = task.actualStartAt
          ? new Date(task.actualStartAt)
          : null;
        const actualEnd = task.actualEndAt
          ? new Date(task.actualEndAt)
          : null;
        const displayStart = actualStart ?? plannedStart;
        const displayEnd = actualEnd ?? plannedEnd;

        const plannedLabel = t('smelting.schedule.plannedRange', {
          start: format(plannedStart, 'dd MMM HH:mm'),
          end: format(plannedEnd, 'HH:mm'),
        });

        return {
          id: task.id,
          label: `${task.furnace?.name ?? ''} · ${task.alloyType?.name ?? ''}`,
          plannedLabel,
          startOffset: differenceInMinutes(displayStart, minDateValue),
          duration: Math.max(differenceInMinutes(displayEnd, displayStart), 1),
          color: statusColors[task.status],
          status: task.status,
          furnaceName: task.furnace?.name,
          conflict: conflicts.has(task.id),
          responsibleUser: task.responsibleUser?.fullName,
        };
      })
      .sort((a, b) => a.startOffset - b.startOffset);
    
    return { 
      chartData: chartDataResult, 
      minDate: minDateValue,
    };
  }, [weekTasks, weekStart, t]);

  const maxMinutes = useMemo(() => {
    if (!chartData.length) return 7 * 24 * 60; // 7 дней в минутах
    // Максимум - конец недели
    return differenceInMinutes(weekEnd, weekStart);
  }, [chartData, weekStart, weekEnd]);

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
        <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
          <Stack direction="row" alignItems="center" gap={1} sx={{ mr: 1 }}>
            <IconButton onClick={handlePreviousWeek} size="small">
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="body2" sx={{ minWidth: 200, textAlign: 'center' }}>
              {format(weekStart, 'dd MMM yyyy')} - {format(weekEnd, 'dd MMM yyyy')}
            </Typography>
            <IconButton onClick={handleNextWeek} size="small">
              <ArrowForwardIcon />
            </IconButton>
            <IconButton onClick={handleOpenCalendar} size="small" color="primary">
              <CalendarMonthIcon />
            </IconButton>
          </Stack>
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
      <Popover
        open={Boolean(calendarAnchor)}
        anchorEl={calendarAnchor}
        onClose={handleCloseCalendar}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DateCalendar
            value={currentWeekStart}
            onChange={handleDateSelect}
            views={['day']}
            openTo="day"
            showDaysOutsideCurrentMonth
          />
        </LocalizationProvider>
      </Popover>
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
                formatter={(_value, _name, props) => {
                  const payload = (props?.payload ?? {}) as Partial<ChartItem>;
                  const planned = payload.plannedLabel ?? '';
                  const responsible = payload.responsibleUser
                    ? `\n${t('smelting.tasks.fields.responsible')}: ${payload.responsibleUser}`
                    : '';
                  return `${planned}${responsible}`;
                }}
                labelFormatter={() => ''}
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

