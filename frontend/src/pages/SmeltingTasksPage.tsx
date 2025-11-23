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
  const { data: allTasks, isLoading } = useSmeltingTasks({});

  const filteredTasks = useMemo(() => {
    if (!allTasks) return [];
    
    return allTasks.filter((task: SmeltingTask) => {
      if (filters.furnaceId && task.furnaceId !== filters.furnaceId) {
        return false;
      }
      
      if (filters.alloyTypeId && task.alloyTypeId !== filters.alloyTypeId) {
        return false;
      }
      
      if (filters.status && filters.status !== 'ALL' && task.status !== filters.status) {
        return false;
      }
      
      if (filters.dateFrom) {
        const taskDate = new Date(task.plannedStartAt);
        const filterDate = new Date(filters.dateFrom);
        filterDate.setHours(0, 0, 0, 0);
        if (taskDate < filterDate) {
          return false;
        }
      }
      
      if (filters.dateTo) {
        const taskDate = new Date(task.plannedStartAt);
        const filterDate = new Date(filters.dateTo);
        filterDate.setHours(23, 59, 59, 999);
        if (taskDate > filterDate) {
          return false;
        }
      }
      
      return true;
    });
  }, [allTasks, filters]);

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

