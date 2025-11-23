import { Paper, Stack, TextField, MenuItem, Button } from '@mui/material';
import type { ChangeEvent } from 'react';
import { useLocale } from '../../../i18n';
import type {
  AlloyType,
  Furnace,
  SmeltingFilters,
  SmeltingTaskStatus,
} from '../types';

interface Props {
  filters: SmeltingFilters;
  onChange: (filters: SmeltingFilters) => void;
  furnaces?: Furnace[];
  alloys?: AlloyType[];
}

const statusOptions: Array<SmeltingTaskStatus | 'ALL'> = [
  'ALL',
  'PLANNED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

export const TaskFilters = ({
  filters,
  onChange,
  furnaces,
  alloys,
}: Props) => {
  const { t } = useLocale();

  const handleFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const value = event.target.value;
    const fieldName = event.target.name;
    const newFilters = { ...filters };
    
    if (value === '' && (fieldName === 'furnaceId' || fieldName === 'alloyTypeId' || fieldName === 'dateFrom' || fieldName === 'dateTo')) {
      delete newFilters[fieldName as keyof SmeltingFilters];
    } else if (fieldName === 'status') {
      newFilters.status = (value === 'ALL' ? 'ALL' : value) as SmeltingTaskStatus | 'ALL';
    } else {
      newFilters[fieldName as keyof SmeltingFilters] = value as any;
    }
    
    onChange(newFilters);
  };

  const handleReset = () => {
    onChange({
      status: 'ALL',
    });
  };

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems="flex-start"
      >
        <TextField
          select
          fullWidth
          label={t('smelting.tasks.filters.furnace')}
          name="furnaceId"
          value={filters.furnaceId ?? ''}
          onChange={handleFieldChange}
        >
          <MenuItem value="">{t('common.all')}</MenuItem>
          {furnaces?.map((furnace) => (
            <MenuItem key={furnace.id} value={furnace.id}>
              {furnace.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          fullWidth
          label={t('smelting.tasks.filters.alloy')}
          name="alloyTypeId"
          value={filters.alloyTypeId ?? ''}
          onChange={handleFieldChange}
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
          fullWidth
          label={t('smelting.tasks.filters.status')}
          name="status"
          value={filters.status ?? 'ALL'}
          onChange={handleFieldChange}
        >
          {statusOptions.map((status) => (
            <MenuItem key={status} value={status}>
              {status === 'ALL'
                ? t('common.all')
                : t(`smelting.tasks.status.${status}`)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          type="date"
          label={t('smelting.tasks.filters.dateFrom')}
          name="dateFrom"
          value={filters.dateFrom ?? ''}
          onChange={handleFieldChange}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          type="date"
          label={t('smelting.tasks.filters.dateTo')}
          name="dateTo"
          value={filters.dateTo ?? ''}
          onChange={handleFieldChange}
          InputLabelProps={{ shrink: true }}
        />
        <Button onClick={handleReset}>{t('common.reset')}</Button>
      </Stack>
    </Paper>
  );
};

