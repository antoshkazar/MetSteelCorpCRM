import { Stack } from '@mui/material';
import { useState } from 'react';
import type { BilletFilters as FiltersType } from '../features/billets/types';
import { useBillets } from '../features/billets/hooks';
import { BilletFiltersPanel } from '../features/billets/components/BilletFilters';
import { BilletTable } from '../features/billets/components/BilletTable';
import { useAlloyTypes, useSmeltingTasks } from '../features/smelting/hooks';

const BilletsPage = () => {
  const [filters, setFilters] = useState<FiltersType>({});
  const { data: billets, isLoading } = useBillets(filters);
  const { data: alloys } = useAlloyTypes();
  const { data: tasks } = useSmeltingTasks({});

  return (
    <Stack spacing={3}>
      <BilletFiltersPanel
        filters={filters}
        onChange={setFilters}
        alloys={alloys}
        tasks={tasks}
      />
      <BilletTable billets={billets} isLoading={isLoading} />
    </Stack>
  );
};

export default BilletsPage;

