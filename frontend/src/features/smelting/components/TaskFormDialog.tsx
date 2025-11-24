import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState, useMemo } from 'react';
import { format } from 'date-fns';
import axios from 'axios';
import { useLocale } from '../../../i18n';
import {
  useAlloyTypes,
  useCreateSmeltingTask,
  useFurnaces,
  useSuggestSmeltingSlot,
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

const pad = (value: number) => value.toString().padStart(2, '0');

const combineToIso = (date: string, time: string) => {
  const safeTime = time?.length === 5 ? `${time}:00` : time;
  return new Date(`${date}T${safeTime}`).toISOString();
};

const toDateInput = (iso?: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toTimeInput = (iso?: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const TaskFormDialog = ({ open, onClose, task }: Props) => {
  const { t } = useLocale();
  const { data: furnaces } = useFurnaces();
  const { data: alloys } = useAlloyTypes();
  const { data: users } = useUsers();
  const createMutation = useCreateSmeltingTask();
  const updateMutation = useUpdateSmeltingTask();
  const suggestSlotMutation = useSuggestSmeltingSlot();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [suggestionMessage, setSuggestionMessage] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: buildTaskDefaults(task),
  });

  // Отслеживаем выбранную печь в реальном времени
  const selectedFurnaceId = watch('furnaceId');

  useEffect(() => {
    reset(buildTaskDefaults(task));
    setSubmitError(null);
    setSuggestionMessage(null);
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

  // Получаем выбранную печь из формы (используем watch для реактивности)
  const selectedFurnace = furnaces?.find((f) => f.id === selectedFurnaceId);

  // Фильтруем сплавы в зависимости от выбранной печи
  const availableAlloys = useMemo(() => {
    if (!selectedFurnaceId || !selectedFurnace) {
      // Если печь не выбрана, показываем все сплавы
      return alloys ?? [];
    }

    // Получаем список поддерживаемых сплавов печи
    const supportedAlloyIds = new Set(
      selectedFurnace.supportedAlloyTypes?.map((a) => a.id) ??
        selectedFurnace.supportedAlloyTypeIds ??
        [],
    );

    // Фильтруем сплавы, оставляя только поддерживаемые
    return (alloys ?? []).filter((alloy) => supportedAlloyIds.has(alloy.id));
  }, [selectedFurnaceId, selectedFurnace, alloys]);

  // Сбрасываем выбор сплава, если выбранный сплав не поддерживается выбранной печью
  // Но только если это не редактирование существующей задачи (чтобы не потерять данные)
  useEffect(() => {
    const currentAlloyId = getValues('alloyTypeId');
    if (currentAlloyId && selectedFurnace && !task) {
      // При создании новой задачи сбрасываем неподдерживаемый сплав
      const isSupported = availableAlloys.some((a) => a.id === currentAlloyId);
      if (!isSupported) {
        setValue('alloyTypeId', '');
      }
    }
  }, [selectedFurnaceId, selectedFurnace, availableAlloys, getValues, setValue, task]);

  const handleSuggestSlot = async () => {
    setSuggestionMessage(null);
    setSubmitError(null);
    const values = getValues();
    if (
      !values.furnaceId ||
      !values.plannedStartDate ||
      !values.plannedStartTime ||
      !values.plannedEndDate ||
      !values.plannedEndTime
    ) {
      setSubmitError(t('smelting.tasks.suggest.missingFields'));
      return;
    }
    const startIso = combineToIso(
      values.plannedStartDate,
      values.plannedStartTime,
    );
    const endIso = combineToIso(values.plannedEndDate, values.plannedEndTime);
    const start = new Date(startIso);
    const end = new Date(endIso);
    const durationMinutes = Math.round(
      (end.getTime() - start.getTime()) / 60000,
    );
    if (durationMinutes <= 0) {
      setSubmitError(t('smelting.tasks.validation.endAfterStart'));
      return;
    }
    try {
      const suggestion = await suggestSlotMutation.mutateAsync({
        furnaceId: values.furnaceId,
        preferredStartAt: startIso,
        durationMinutes,
        ...(task ? { ignoreTaskId: task.id } : {}),
      });
      setValue('plannedStartDate', toDateInput(suggestion.suggestedStartAt));
      setValue('plannedStartTime', toTimeInput(suggestion.suggestedStartAt));
      setValue('plannedEndDate', toDateInput(suggestion.suggestedEndAt));
      setValue('plannedEndTime', toTimeInput(suggestion.suggestedEndAt));
      setSuggestionMessage(
        t('smelting.tasks.suggest.success', {
          start: format(new Date(suggestion.suggestedStartAt), 'dd.MM HH:mm'),
          end: format(new Date(suggestion.suggestedEndAt), 'dd.MM HH:mm'),
        }),
      );
    } catch (error) {
      console.error('Failed to suggest smelting slot', error);
      setSubmitError(t('smelting.tasks.suggest.error'));
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    setSuggestionMessage(null);
    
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
      autoSchedule: values.autoSchedule,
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
          {suggestionMessage && (
            <Alert
              severity="info"
              onClose={() => setSuggestionMessage(null)}
            >
              {suggestionMessage}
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
                    onChange={(e) => {
                      field.onChange(e);
                      // При смене печи проверяем, поддерживается ли текущий сплав новой печью
                      const newFurnaceId = e.target.value;
                      const newFurnace = furnaces?.find((f) => f.id === newFurnaceId);
                      const currentAlloyId = getValues('alloyTypeId');
                      
                      if (currentAlloyId && newFurnace) {
                        const supportedAlloyIds = new Set(
                          newFurnace.supportedAlloyTypes?.map((a) => a.id) ??
                            newFurnace.supportedAlloyTypeIds ??
                            [],
                        );
                        // Если текущий сплав не поддерживается новой печью, сбрасываем его
                        if (!supportedAlloyIds.has(currentAlloyId)) {
                          setValue('alloyTypeId', '');
                        }
                      } else if (!newFurnaceId) {
                        // Если печь не выбрана, сбрасываем сплав
                        setValue('alloyTypeId', '');
                      }
                    }}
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
                    disabled={!selectedFurnaceId}
                    helperText={
                      selectedFurnaceId && availableAlloys.length === 0
                        ? t('smelting.tasks.validation.noSupportedAlloys')
                        : selectedFurnaceId
                          ? t('smelting.tasks.fields.alloyHelper', {
                              count: availableAlloys.length,
                            })
                          : undefined
                    }
                  >
                    {availableAlloys.length > 0 ? (
                      availableAlloys.map((alloy) => (
                        <MenuItem key={alloy.id} value={alloy.id}>
                          {alloy.name}
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled value="">
                        {selectedFurnaceId
                          ? t('smelting.tasks.validation.noSupportedAlloys')
                          : t('smelting.tasks.fields.selectFurnaceFirst')}
                      </MenuItem>
                    )}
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
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              alignItems={{ xs: 'flex-start', md: 'center' }}
            >
              <Button
                variant="outlined"
                onClick={handleSuggestSlot}
                disabled={suggestSlotMutation.isPending}
              >
                {t('smelting.tasks.actions.suggestSlot')}
              </Button>
              <Controller
                name="autoSchedule"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        checked={Boolean(field.value)}
                        color="primary"
                      />
                    }
                    label={t('smelting.tasks.fields.autoSchedule')}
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
