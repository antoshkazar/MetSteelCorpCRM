import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useState } from 'react';
import { format } from 'date-fns';
import { useLocale } from '../../../i18n';
import type { SmeltingTask } from '../types';
import { TaskFormDialog } from './TaskFormDialog';
import { CompleteTaskDialog } from './CompleteTaskDialog';
import {
  useStartSmeltingTask,
  useCancelSmeltingTask,
} from '../hooks';

interface Props {
  tasks?: SmeltingTask[];
  isLoading: boolean;
}

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  return format(new Date(value), 'dd MMM HH:mm');
};

export const TaskList = ({ tasks, isLoading }: Props) => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [selected, setSelected] = useState<SmeltingTask | null>(null);
  const [taskToComplete, setTaskToComplete] = useState<SmeltingTask | null>(null);
  const startMutation = useStartSmeltingTask();
  const cancelMutation = useCancelSmeltingTask();

  const handleCreate = () => {
    setSelected(null);
    setOpen(true);
  };

  const handleEdit = (task: SmeltingTask, event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    setSelected(task);
    setOpen(true);
  };

  const handleStart = async (task: SmeltingTask, event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    try {
      await startMutation.mutateAsync(task.id);
    } catch (error) {
      console.error('Failed to start task', error);
    }
  };

  const handleComplete = (task: SmeltingTask, event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!task) {
      return;
    }
    setTaskToComplete(task);
    setCompleteOpen(true);
  };

  const handleCancel = async (task: SmeltingTask, event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    if (!confirm(t('smelting.tasks.cancel.confirm'))) return;
    try {
      await cancelMutation.mutateAsync(task.id);
    } catch (error) {
      console.error('Failed to cancel task', error);
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        gap={2}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        mb={3}
      >
        <Box>
          <Typography variant="h5">{t('smelting.tasks.title')}</Typography>
          <Typography color="text.secondary">
            {t('smelting.tasks.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          {t('smelting.tasks.add')}
        </Button>
      </Stack>
      {isLoading ? (
        <Stack alignItems="center" py={6}>
          <CircularProgress />
        </Stack>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('smelting.tasks.columns.furnace')}</TableCell>
              <TableCell>{t('smelting.tasks.columns.alloy')}</TableCell>
              <TableCell>{t('smelting.tasks.columns.responsible')}</TableCell>
              <TableCell>{t('smelting.tasks.columns.window')}</TableCell>
              <TableCell>{t('smelting.tasks.table.actualStart')}</TableCell>
              <TableCell>{t('smelting.tasks.table.actualEnd')}</TableCell>
              <TableCell>{t('smelting.tasks.columns.volume')}</TableCell>
              <TableCell>{t('smelting.tasks.columns.status')}</TableCell>
              <TableCell align="right">{t('common.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks?.map((task) => (
              <TableRow
                key={task.id}
                hover
                onClick={(e) => {
                  // Предотвращаем всплытие только если клик не на кнопке действия
                  const target = e.target as HTMLElement;
                  if (target.closest('button, [role="button"]')) {
                    e.stopPropagation();
                  }
                }}
              >
                <TableCell>
                  <Typography fontWeight={600}>
                    {task.furnace?.name ?? '—'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {task.furnace?.furnaceType?.name}
                  </Typography>
                </TableCell>
                <TableCell>{task.alloyType?.name ?? '—'}</TableCell>
                <TableCell>
                  <Stack direction="row" gap={1} alignItems="center">
                    <Avatar sx={{ width: 28, height: 28 }}>
                      {task.responsibleUser?.fullName?.charAt(0)}
                    </Avatar>
                    <Typography variant="body2">
                      {task.responsibleUser?.fullName ?? '—'}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>
                  {formatDate(task.plannedStartAt)} →{' '}
                  {formatDate(task.plannedEndAt)}
                </TableCell>
                <TableCell>{formatDate(task.actualStartAt)}</TableCell>
                <TableCell>{formatDate(task.actualEndAt)}</TableCell>
                <TableCell>
                  {task.plannedVolumeM3.toLocaleString()} m³ ·{' '}
                  {task.plannedMassKg.toLocaleString()} kg
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={t(`smelting.tasks.status.${task.status}`)}
                    color={
                      task.status === 'COMPLETED'
                        ? 'success'
                        : task.status === 'IN_PROGRESS'
                          ? 'info'
                          : task.status === 'CANCELLED'
                            ? 'error'
                            : 'default'
                    }
                  />
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                    {task.status === 'PLANNED' && (
                      <IconButton
                        type="button"
                        size="small"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleStart(task, e);
                        }}
                        title={t('smelting.tasks.actions.start')}
                        color="primary"
                      >
                        <PlayArrowIcon fontSize="small" />
                      </IconButton>
                    )}
                    {task.status === 'IN_PROGRESS' && (
                      <IconButton
                        type="button"
                        size="small"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleComplete(task, e);
                        }}
                        title={t('smelting.tasks.actions.complete')}
                        color="success"
                      >
                        <CheckCircleIcon fontSize="small" />
                      </IconButton>
                    )}
                    {(task.status === 'PLANNED' || task.status === 'IN_PROGRESS') && (
                      <IconButton
                        type="button"
                        size="small"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleCancel(task, e);
                        }}
                        title={t('smelting.tasks.actions.cancel')}
                        color="error"
                      >
                        <CancelIcon fontSize="small" />
                      </IconButton>
                    )}
                    <IconButton
                      type="button"
                      size="small"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleEdit(task, e);
                      }}
                      title={t('smelting.tasks.actions.edit')}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {open && (
        <TaskFormDialog
          open={open}
          onClose={() => setOpen(false)}
          task={selected ?? undefined}
        />
      )}
      {taskToComplete && (
        <CompleteTaskDialog
          open={completeOpen}
          onClose={() => {
            setCompleteOpen(false);
            setTaskToComplete(null);
          }}
          task={taskToComplete}
        />
      )}
    </Paper>
  );
};

