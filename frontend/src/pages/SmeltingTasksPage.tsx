import { Stack } from '@mui/material';
import { useState, useMemo } from 'react';
import {
  useAlloyTypes,
  useFurnaces,
  useSmeltingTasks,
} from '../features/smelting/hooks';
import { TaskFilters } from '../features/smelting/components/TaskFilters';
import { TaskList } from '../features/smelting/components/TaskList';
import { TaskSchedule } from '../features/smelting/components/TaskSchedule';
import type { SmeltingFilters, SmeltingTask } from '../features/smelting/types';

const SmeltingTasksPage = () => {
  const { data: furnaces } = useFurnaces();
  const { data: alloys } = useAlloyTypes();
  const [filters, setFilters] = useState<SmeltingFilters>({ status: 'ALL' });
  const { data: allTasks, isLoading } = useSmeltingTasks(filters);

  // Tasks are now filtered on the server side
  const filteredTasks = allTasks || [];

  return (
    <Stack spacing={3}>
      <TaskFilters
        filters={filters}
        onChange={setFilters}
        furnaces={furnaces}
        alloys={alloys}
      />
      <TaskList tasks={filteredTasks} isLoading={isLoading} />
      <TaskSchedule tasks={filteredTasks} />
    </Stack>
  );
};

export default SmeltingTasksPage;

