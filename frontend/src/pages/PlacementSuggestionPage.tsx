import { useBillets } from '../features/billets/hooks';
import { useWarehousesStructure } from '../features/warehouse/hooks';
import { PlacementSuggestionPanel } from '../features/warehouse/components/PlacementSuggestionPanel';
import { useState } from 'react';
import type { BilletFilters } from '../features/billets/types';

const PlacementSuggestionPage = () => {
  const [filters] = useState<BilletFilters>({ status: 'ON_WAREHOUSE' });
  const { data: billets, isLoading: billetsLoading } = useBillets(filters);
  const { data: warehouses } = useWarehousesStructure();

  return (
    <PlacementSuggestionPanel
      billets={billets}
      warehouses={warehouses}
      isBilletsLoading={billetsLoading}
    />
  );
};

export default PlacementSuggestionPage;

