import { Stack } from '@mui/material';
import { SectionPage } from '../components/layout/SectionPage';
import { useLocale } from '../i18n';
import { useMachines, useTrips } from '../features/logistics/hooks';
import { MachinesTable } from '../features/logistics/components/MachinesTable';
import { TripsTable } from '../features/logistics/components/TripsTable';
import { LoadingSuggestionPanel } from '../features/logistics/components/LoadingSuggestionPanel';
import { useBillets } from '../features/billets/hooks';
import { MachineFormDialog } from '../features/logistics/components/MachineFormDialog';
import { TripFormDialog } from '../features/logistics/components/TripFormDialog';
import { AssignTripBilletsDialog } from '../features/logistics/components/AssignTripBilletsDialog';
import { useState } from 'react';
import type { Trip } from '../features/logistics/types';
import { Trip3DLoadView } from '../features/logistics/components/Trip3DLoadView';

const LogisticsPage = () => {
  const { t } = useLocale();
  const [machineDialogOpen, setMachineDialogOpen] = useState(false);
  const [tripDialogOpen, setTripDialogOpen] = useState(false);
  const [assignTrip, setAssignTrip] = useState<Trip | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const { data: machines, isLoading: machinesLoading } = useMachines();
  const { data: trips, isLoading: tripsLoading } = useTrips();
  const { data: billets, isLoading: billetsLoading } = useBillets({
    status: 'ON_WAREHOUSE',
  });

  return (
    <SectionPage
      title={t('pages.logistics.title')}
      description={t('pages.logistics.description')}
    >
      <Stack spacing={3}>
        <LoadingSuggestionPanel
          billets={billets}
          machines={machines}
          isBilletsLoading={billetsLoading}
        />
        <MachinesTable
          machines={machines}
          isLoading={machinesLoading}
          onAdd={() => setMachineDialogOpen(true)}
        />
        <TripsTable
          trips={trips}
          isLoading={tripsLoading}
          onAddTrip={() => setTripDialogOpen(true)}
          onAssignBillets={(trip) => setAssignTrip(trip)}
          onSelectTrip={(trip) => setSelectedTrip(trip)}
        />
        <Trip3DLoadView trip={selectedTrip} />
      </Stack>
      <MachineFormDialog
        open={machineDialogOpen}
        onClose={() => setMachineDialogOpen(false)}
      />
      <TripFormDialog open={tripDialogOpen} onClose={() => setTripDialogOpen(false)} />
      <AssignTripBilletsDialog
        open={!!assignTrip}
        onClose={() => setAssignTrip(null)}
        trip={assignTrip}
        billets={billets}
      />
    </SectionPage>
  );
};

export default LogisticsPage;
