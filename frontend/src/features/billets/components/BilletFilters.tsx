import {
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
} from '@mui/material';
import type { ChangeEvent } from 'react';
import { useLocale } from '../../../i18n';
import type { AlloyType, SmeltingTask } from '../../smelting/types';
import type { BilletFilters as BilletFiltersModel, BilletStatus } from '../types';

interface Props {
  filters: BilletFiltersModel;
  onChange: (filters: BilletFiltersModel) => void;
  alloys?: AlloyType[];
  tasks?: SmeltingTask[];
}

const statusOptions: Array<BilletStatus | 'ALL'> = [
  'ALL',
  'COOLING',
  'ON_WAREHOUSE',
  'LOADING',
  'SHIPPED',
];

export const BilletFiltersPanel = ({ filters, onChange, alloys, tasks }: Props) => {
  const { t } = useLocale();

  const handleFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    onChange({ ...filters, [event.target.name]: event.target.value });
  };

  const handleReset = () => {
    onChange({});
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems="flex-start"
      >
        <TextField
          select
          label={t('billets.filters.status')}
          name="status"
          value={filters.status ?? 'ALL'}
          onChange={handleFieldChange}
          fullWidth
        >
          {statusOptions.map((status) => (
            <MenuItem key={status} value={status}>
              {status === 'ALL'
                ? t('common.all')
                : t(`billets.status.${status}`)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('billets.filters.alloy')}
          name="alloyTypeId"
          value={filters.alloyTypeId ?? ''}
          onChange={handleFieldChange}
          fullWidth
        >
          <MenuItem value="">{t('common.all')}</MenuItem>
          {alloys?.map((alloy) => (
            <MenuItem key={alloy.id} value={alloy.id}>
              {alloy.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('billets.filters.task')}
          name="smeltingTaskId"
          value={filters.smeltingTaskId ?? ''}
          onChange={handleFieldChange}
          fullWidth
        >
          <MenuItem value="">{t('common.all')}</MenuItem>
          {tasks?.map((task) => (
            <MenuItem key={task.id} value={task.id}>
              {task.furnace?.name} · {task.alloyType?.name} ({task.id.substring(0, 8)})
            </MenuItem>
          ))}
        </TextField>
        <Button onClick={handleReset}>{t('common.reset')}</Button>
      </Stack>
    </Paper>
  );
};

