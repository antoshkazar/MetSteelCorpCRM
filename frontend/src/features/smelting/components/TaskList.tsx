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
import { useState } from 'react';
import { format } from 'date-fns';
import { useLocale } from '../../../i18n';
import type { SmeltingTask } from '../types';
import { TaskFormDialog } from './TaskFormDialog';

interface Props {
  tasks?: SmeltingTask[];
  isLoading: boolean;
}

const formatDate = (value: string) =>
  format(new Date(value), 'dd MMM HH:mm');

export const TaskList = ({ tasks, isLoading }: Props) => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SmeltingTask | null>(null);

  const handleCreate = () => {
    setSelected(null);
    setOpen(true);
  };

  const handleEdit = (task: SmeltingTask) => {
    setSelected(task);
    setOpen(true);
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
              <TableCell>{t('smelting.tasks.columns.volume')}</TableCell>
              <TableCell>{t('smelting.tasks.columns.status')}</TableCell>
              <TableCell align="right">{t('common.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks?.map((task) => (
              <TableRow key={task.id} hover>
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
                  <IconButton onClick={() => handleEdit(task)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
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
    </Paper>
  );
};

