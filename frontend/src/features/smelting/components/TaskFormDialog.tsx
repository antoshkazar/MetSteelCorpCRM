import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocale } from '../../../i18n';
import {
  useAlloyTypes,
  useCreateSmeltingTask,
  useFurnaces,
  useUpdateSmeltingTask,
  useUsers,
  buildTaskDefaults,
} from '../hooks';
import type { SmeltingTask, SmeltingTaskStatus } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  task?: SmeltingTask;
}

type FormValues = ReturnType<typeof buildTaskDefaults>;

const statusOptions: SmeltingTaskStatus[] = [
  'PLANNED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

const combineToIso = (date: string, time: string) => {
  const safeTime = time?.length === 5 ? `${time}:00` : time;
  return new Date(`${date}T${safeTime}`).toISOString();
};

export const TaskFormDialog = ({ open, onClose, task }: Props) => {
  const { t } = useLocale();
  const { data: furnaces } = useFurnaces();
  const { data: alloys } = useAlloyTypes();
  const { data: users } = useUsers();
  const createMutation = useCreateSmeltingTask();
  const updateMutation = useUpdateSmeltingTask();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: buildTaskDefaults(task),
  });

  useEffect(() => {
    reset(buildTaskDefaults(task));
    setSubmitError(null);
  }, [task, reset]);

  const validateEndAfterStart = () => {
    const startDate = getValues('plannedStartDate');
    const startTime = getValues('plannedStartTime');
    const endDate = getValues('plannedEndDate');
    const endTime = getValues('plannedEndTime');
    if (!startDate || !startTime || !endDate || !endTime) return true;
    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);
    return end > start ? true : t('smelting.tasks.validation.endAfterStart');
  };

  const validateFurnaceStatus = () => {
    const furnaceId = getValues('furnaceId');
    if (!furnaceId) return true;
    const furnace = furnaces?.find((f) => f.id === furnaceId);
    if (furnace?.status === 'MAINTENANCE') {
      return t('smelting.tasks.validation.furnaceMaintenance');
    }
    return true;
  };

  const availableFurnaces = furnaces?.filter((f) => f.status === 'IN_SERVICE') ?? [];

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    
    // Проверка статуса печи
    const selectedFurnace = furnaces?.find((f) => f.id === values.furnaceId);
    if (selectedFurnace?.status === 'MAINTENANCE' && !task) {
      setSubmitError(t('smelting.tasks.validation.furnaceMaintenance'));
      return;
    }
    
    const payload = {
      furnaceId: values.furnaceId,
      alloyTypeId: values.alloyTypeId,
      responsibleUserId: values.responsibleUserId,
      plannedVolumeM3: Number(values.plannedVolumeM3),
      plannedMassKg: Number(values.plannedMassKg),
      plannedStartAt: combineToIso(values.plannedStartDate, values.plannedStartTime),
      plannedEndAt: combineToIso(values.plannedEndDate, values.plannedEndTime),
      status: values.status,
    };
    try {
      if (task) {
        await updateMutation.mutateAsync({ id: task.id, payload });
      } else {
        await createMutation.mutateAsync(payload as any);
      }
      onClose();
    } catch (error) {
      console.error('Failed to save smelting task', error);
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;
        if (typeof message === 'string') {
          setSubmitError(message);
        } else if (Array.isArray(message)) {
          setSubmitError(message.join(', '));
        } else {
          setSubmitError(t('smelting.tasks.toast.error'));
        }
      } else {
        setSubmitError(t('smelting.tasks.toast.error'));
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {task ? t('smelting.tasks.editTitle') : t('smelting.tasks.createTitle')}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Stack
            component="form"
            spacing={2}
            id="task-form"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Controller
                name="furnaceId"
                control={control}
                rules={{ required: true, validate: validateFurnaceStatus }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    label={t('smelting.tasks.fields.furnace')}
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    {!task ? (
                      // При создании показываем только печи в статусе IN_SERVICE
                      availableFurnaces.map((furnace) => (
                        <MenuItem key={furnace.id} value={furnace.id}>
                          {furnace.name}
                        </MenuItem>
                      ))
                    ) : (
                      // При редактировании показываем все печи, но с предупреждением
                      furnaces?.map((furnace) => (
                        <MenuItem key={furnace.id} value={furnace.id}>
                          {furnace.name}
                          {furnace.status === 'MAINTENANCE' ? ' (MAINTENANCE)' : ''}
                        </MenuItem>
                      ))
                    )}
                  </TextField>
                )}
              />
              <Controller
                name="alloyTypeId"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label={t('smelting.tasks.fields.alloy')}
                    fullWidth
                  >
                    {alloys?.map((alloy) => (
                      <MenuItem key={alloy.id} value={alloy.id}>
                        {alloy.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <Controller
                name="responsibleUserId"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label={t('smelting.tasks.fields.responsible')}
                    fullWidth
                  >
                    {users?.map((user) => (
                      <MenuItem key={user.id} value={user.id}>
                        {user.fullName}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Controller
                name="plannedVolumeM3"
                control={control}
                rules={{ required: true, min: 0 }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label={t('smelting.tasks.fields.volume')}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="plannedMassKg"
                control={control}
                rules={{ required: true, min: 0 }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label={t('smelting.tasks.fields.mass')}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label={t('smelting.tasks.fields.status')}
                    fullWidth
                  >
                    {statusOptions.map((status) => (
                      <MenuItem key={status} value={status}>
                        {t(`smelting.tasks.status.${status}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Controller
                name="plannedStartDate"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="date"
                    label={t('smelting.tasks.fields.startDate')}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="plannedStartTime"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="time"
                    label={t('smelting.tasks.fields.startTime')}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                )}
              />
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Controller
                name="plannedEndDate"
                control={control}
                rules={{
                  required: true,
                  validate: validateEndAfterStart,
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    type="date"
                    label={t('smelting.tasks.fields.endDate')}
                    InputLabelProps={{ shrink: true }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="plannedEndTime"
                control={control}
                rules={{
                  required: true,
                  validate: validateEndAfterStart,
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    type="time"
                    label={t('smelting.tasks.fields.endTime')}
                    InputLabelProps={{ shrink: true }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    fullWidth
                  />
                )}
              />
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="task-form"
          variant="contained"
          disabled={isSubmitting}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

