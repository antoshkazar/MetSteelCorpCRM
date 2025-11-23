import { Stack } from '@mui/material';
import { useState } from 'react';
import {
  useAlloyTypes,
  useFurnaces,
  useSmeltingTasks,
} from '../features/smelting/hooks';
import { TaskFilters } from '../features/smelting/components/TaskFilters';
import { TaskList } from '../features/smelting/components/TaskList';
import { TaskSchedule } from '../features/smelting/components/TaskSchedule';
import type { SmeltingFilters } from '../features/smelting/types';

const SmeltingTasksPage = () => {
  const { data: furnaces } = useFurnaces();
  const { data: alloys } = useAlloyTypes();
  const [filters, setFilters] = useState<SmeltingFilters>({ status: 'ALL' });
  const { data: tasks, isLoading } = useSmeltingTasks(filters);

  return (
    <Stack spacing={3}>
      <TaskFilters
        filters={filters}
        onChange={setFilters}
        furnaces={furnaces}
        alloys={alloys}
      />
      <TaskList tasks={tasks} isLoading={isLoading} />
      <TaskSchedule tasks={tasks} />
    </Stack>
  );
};

export default SmeltingTasksPage;

