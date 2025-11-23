import { useBillets } from '../features/billets/hooks';
import { useWarehousesStructure } from '../features/warehouse/hooks';
import { PlacementSuggestionPanel } from '../features/warehouse/components/PlacementSuggestionPanel';
import { useMemo } from 'react';
import type { Billet } from '../features/billets/types';

const PlacementSuggestionPage = () => {
  // Загружаем все болванки, затем фильтруем на фронтенде
  const { data: allBillets, isLoading: billetsLoading } = useBillets({});
  const { data: warehouses } = useWarehousesStructure();
  
  // Показываем только болванки на охлаждении и на складе
  const billets = useMemo(() => {
    if (!allBillets) return undefined;
    return allBillets.filter((billet: Billet) => 
      billet.status === 'COOLING' || billet.status === 'ON_WAREHOUSE'
    );
  }, [allBillets]);

  return (
    <PlacementSuggestionPanel
      billets={billets}
      warehouses={warehouses}
      isBilletsLoading={billetsLoading}
    />
  );
};

export default PlacementSuggestionPage;

