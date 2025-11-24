import { Stack } from '@mui/material';
import { SectionPage } from '../components/layout/SectionPage';
import {
  useAlloyTypes,
  useCreateAlloy,
  useDeleteAlloy,
  useUpdateAlloy,
  useFurnaceTypes,
  useCreateFurnaceType,
  useDeleteFurnaceType,
  useUpdateFurnaceType,
  useMachineTypes,
  useCreateMachineType,
  useDeleteMachineType,
  useUpdateMachineType,
  useStatuses,
  useCreateStatus,
  useDeleteStatus,
  useUpdateStatus,
} from '../features/reference/hooks';
import { ReferenceTable } from '../features/reference/components/ReferenceTable';
import { HeuristicSettings } from '../features/reference/components/HeuristicSettings';
import { useLocale } from '../i18n';

const ReferenceDataPage = () => {
  const { t } = useLocale();
  const { data: alloys } = useAlloyTypes();
  const { mutateAsync: createAlloy } = useCreateAlloy();
  const { mutateAsync: updateAlloy } = useUpdateAlloy();
  const { mutateAsync: deleteAlloy } = useDeleteAlloy();

  const { data: furnaceTypes } = useFurnaceTypes();
  const { mutateAsync: createFurnaceType } = useCreateFurnaceType();
  const { mutateAsync: updateFurnaceType } = useUpdateFurnaceType();
  const { mutateAsync: deleteFurnaceType } = useDeleteFurnaceType();

  const { data: machineTypes } = useMachineTypes();
  const { mutateAsync: createMachineType } = useCreateMachineType();
  const { mutateAsync: updateMachineType } = useUpdateMachineType();
  const { mutateAsync: deleteMachineType } = useDeleteMachineType();

  const { data: statuses } = useStatuses();
  const { mutateAsync: createStatus } = useCreateStatus();
  const { mutateAsync: updateStatus } = useUpdateStatus();
  const { mutateAsync: deleteStatus } = useDeleteStatus();

  return (
    <SectionPage
      title={t('pages.reference.title')}
      description={t('pages.reference.description')}
    >
      <Stack spacing={3}>
        <ReferenceTable
          title="Alloy types"
          rows={alloys}
          fields={[
            { key: 'code', label: 'Code' },
            { key: 'name', label: 'Name' },
            { key: 'densityKgM3', label: 'Density (kg/m3)', type: 'number' },
          ]}
          onCreate={(payload) => createAlloy(payload as any)}
          onUpdate={(id, payload) => updateAlloy({ id, payload })}
          onDelete={(id) => deleteAlloy(id)}
        />

        <ReferenceTable
          title="Furnace types"
          rows={furnaceTypes}
          fields={[
            { key: 'code', label: 'Code' },
            { key: 'name', label: 'Name' },
            { key: 'description', label: 'Description' },
          ]}
          onCreate={(payload) => createFurnaceType(payload as any)}
          onUpdate={(id, payload) => updateFurnaceType({ id, payload })}
          onDelete={(id) => deleteFurnaceType(id)}
        />

        <ReferenceTable
          title="Machine types"
          rows={machineTypes}
          fields={[
            { key: 'code', label: 'Code' },
            { key: 'name', label: 'Name' },
            { key: 'description', label: 'Description' },
          ]}
          onCreate={(payload) => createMachineType(payload as any)}
          onUpdate={(id, payload) => updateMachineType({ id, payload })}
          onDelete={(id) => deleteMachineType(id)}
        />

        <ReferenceTable
          title="Statuses"
          rows={statuses}
          fields={[
            { key: 'scope', label: 'Scope' },
            { key: 'code', label: 'Code' },
            { key: 'name', label: 'Name' },
            { key: 'description', label: 'Description' },
          ]}
          onCreate={(payload) => createStatus(payload as any)}
          onUpdate={(id, payload) => updateStatus({ id, payload })}
          onDelete={(id) => deleteStatus({ id, scope: undefined })}
        />

        <HeuristicSettings />
      </Stack>
    </SectionPage>
  );
};

export default ReferenceDataPage;
