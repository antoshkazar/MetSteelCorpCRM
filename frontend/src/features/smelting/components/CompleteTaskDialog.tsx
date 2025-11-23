import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useLocale } from '../../../i18n';
import {
  useAlloyTypes,
  useCompleteSmeltingTask,
} from '../hooks';
import type { AlloyType, BilletInput, SmeltingTask } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  task: SmeltingTask;
}

type FormValues = {
  billets: BilletInput[];
};

export const CompleteTaskDialog = ({ open, onClose, task }: Props) => {
  const { t } = useLocale();
  const { data: alloys } = useAlloyTypes();
  const completeMutation = useCompleteSmeltingTask();
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!open || !task) {
    return null;
  }

  const taskAlloy = useMemo(() => {
    if (!task || !alloys) return undefined;
    return alloys.find((a) => a.id === task.alloyTypeId);
  }, [alloys, task?.alloyTypeId]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      billets: [
        {
          lengthMm: 1000,
          widthMm: 500,
          heightMm: 300,
          quantity: 1,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'billets',
  });

  useEffect(() => {
    if (!open) {
      reset({
        billets: [
          {
            lengthMm: 1000,
            widthMm: 500,
            heightMm: 300,
            quantity: 1,
          },
        ],
      });
      setSubmitError(null);
    }
  }, [open, reset]);

  const watchedBillets = watch('billets');

  const calculateVolume = (billet: BilletInput): number => {
    const length = Number(billet.lengthMm) || 0;
    const width = Number(billet.widthMm) || 0;
    const height = Number(billet.heightMm) || 0;
    return (length / 1000) * (width / 1000) * (height / 1000);
  };

  const calculateMass = (billet: BilletInput, alloy: AlloyType | undefined): number | null => {
    if (billet.massKg !== undefined && billet.massKg !== null && billet.massKg !== '') {
      const mass = Number(billet.massKg);
      if (!isNaN(mass) && mass > 0) {
        return mass;
      }
    }
    if (alloy?.densityKgM3) {
      const volume = calculateVolume(billet);
      const calculatedMass = volume * Number(alloy.densityKgM3);
      return Number(calculatedMass.toFixed(3));
    }
    return null;
  };

  const totalVolume = useMemo(() => {
    return watchedBillets.reduce((sum, billet) => {
      const volume = calculateVolume(billet);
      const quantity = billet.quantity ?? 1;
      return sum + volume * quantity;
    }, 0);
  }, [watchedBillets]);

  const totalMass = useMemo(() => {
    return watchedBillets.reduce((sum, billet) => {
      const mass = calculateMass(billet, taskAlloy);
      if (mass === null) return sum;
      const quantity = billet.quantity ?? 1;
      return sum + mass * quantity;
    }, 0);
  }, [watchedBillets, taskAlloy]);

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      const payload = {
        billets: values.billets.map((b) => ({
          lengthMm: Number(b.lengthMm),
          widthMm: Number(b.widthMm),
          heightMm: Number(b.heightMm),
          quantity: Number(b.quantity ?? 1),
          ...(b.massKg && b.massKg > 0 ? { massKg: Number(b.massKg) } : {}),
        })),
      };
      await completeMutation.mutateAsync({ id: task.id, payload });
      onClose();
    } catch (error: any) {
      console.error('Failed to complete task', error);
      const message = error?.response?.data?.message;
      if (typeof message === 'string') {
        setSubmitError(message);
      } else if (Array.isArray(message)) {
        setSubmitError(message.join(', '));
      } else {
        setSubmitError(t('smelting.tasks.complete.error'));
      }
    }
  };

  if (!open || !task) {
    return null;
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>{t('smelting.tasks.complete.title')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {submitError && (
            <Alert severity="error" onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}
          >
            <Typography variant="body2">
              <strong>{t('smelting.tasks.complete.taskInfo')}:</strong>{' '}
              {task.furnace?.name ?? '—'} · {task.alloyType?.name ?? '—'}
            </Typography>
            <Typography variant="body2">
              <strong>{t('smelting.tasks.complete.plannedVolume')}:</strong>{' '}
              {Number(task.plannedVolumeM3 || 0).toFixed(3)} m³ ·{' '}
              {Number(task.plannedMassKg || 0).toFixed(2)} kg
            </Typography>
            {taskAlloy?.densityKgM3 && (
              <Typography variant="body2" color="text.secondary">
                {t('smelting.tasks.complete.alloyDensity')}: {taskAlloy.densityKgM3} kg/m³
              </Typography>
            )}
          </Stack>
          <Stack
            component="form"
            id="complete-task-form"
            spacing={2}
            onSubmit={handleSubmit(onSubmit)}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">{t('smelting.tasks.complete.billets')}</Typography>
              <Button
                startIcon={<AddIcon />}
                onClick={() =>
                  append({
                    lengthMm: 1000,
                    widthMm: 500,
                    heightMm: 300,
                    quantity: 1,
                  })
                }
                size="small"
              >
                {t('smelting.tasks.complete.addBillet')}
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('smelting.tasks.complete.columns.length')}</TableCell>
                  <TableCell>{t('smelting.tasks.complete.columns.width')}</TableCell>
                  <TableCell>{t('smelting.tasks.complete.columns.height')}</TableCell>
                  <TableCell>{t('smelting.tasks.complete.columns.quantity')}</TableCell>
                  <TableCell>{t('smelting.tasks.complete.columns.volume')}</TableCell>
                  <TableCell>{t('smelting.tasks.complete.columns.mass')}</TableCell>
                  <TableCell align="right">{t('common.actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fields.map((field, index) => {
                  const billet = watchedBillets[index];
                  if (!billet) return null;
                  const volume = calculateVolume(billet);
                  const mass = calculateMass(billet, taskAlloy);
                  const quantity = billet.quantity ?? 1;
                  return (
                    <TableRow key={field.id}>
                      <TableCell>
                        <Controller
                          name={`billets.${index}.lengthMm`}
                          control={control}
                          rules={{ required: true, min: 1 }}
                          render={({ field: f, fieldState }) => (
                            <TextField
                              {...f}
                              type="number"
                              size="small"
                              error={!!fieldState.error}
                              inputProps={{ min: 1 }}
                              sx={{ width: 100 }}
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Controller
                          name={`billets.${index}.widthMm`}
                          control={control}
                          rules={{ required: true, min: 1 }}
                          render={({ field: f, fieldState }) => (
                            <TextField
                              {...f}
                              type="number"
                              size="small"
                              error={!!fieldState.error}
                              inputProps={{ min: 1 }}
                              sx={{ width: 100 }}
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Controller
                          name={`billets.${index}.heightMm`}
                          control={control}
                          rules={{ required: true, min: 1 }}
                          render={({ field: f, fieldState }) => (
                            <TextField
                              {...f}
                              type="number"
                              size="small"
                              error={!!fieldState.error}
                              inputProps={{ min: 1 }}
                              sx={{ width: 100 }}
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Controller
                          name={`billets.${index}.quantity`}
                          control={control}
                          rules={{ required: true, min: 1 }}
                          render={({ field: f, fieldState }) => (
                            <TextField
                              {...f}
                              type="number"
                              size="small"
                              error={!!fieldState.error}
                              inputProps={{ min: 1 }}
                              sx={{ width: 80 }}
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {typeof volume === 'number' &&
                          typeof quantity === 'number' &&
                          !isNaN(volume) &&
                          !isNaN(quantity)
                            ? Number(volume * quantity).toFixed(4)
                            : '0.0000'}{' '}
                          m³
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5}>
                          <Controller
                            name={`billets.${index}.massKg`}
                            control={control}
                            rules={{ min: 0.1 }}
                            render={({ field: f, fieldState }) => (
                              <TextField
                                {...f}
                                type="number"
                                size="small"
                                placeholder={
                                  mass !== null && typeof mass === 'number'
                                    ? Number(mass).toFixed(3)
                                    : '—'
                                }
                                error={!!fieldState.error}
                                inputProps={{ min: 0.1, step: 0.001 }}
                                sx={{ width: 120 }}
                                helperText={
                                  !f.value && mass !== null && typeof mass === 'number'
                                    ? t('smelting.tasks.complete.calculated')
                                    : undefined
                                }
                              />
                            )}
                          />
                        </Stack>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() => remove(index)}
                          disabled={fields.length === 1}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}
            >
              <Typography variant="body2">
                <strong>{t('smelting.tasks.complete.totalVolume')}:</strong>{' '}
                {typeof totalVolume === 'number' && !isNaN(totalVolume)
                  ? Number(totalVolume).toFixed(4)
                  : '0.0000'}{' '}
                m³
              </Typography>
              <Typography variant="body2">
                <strong>{t('smelting.tasks.complete.totalMass')}:</strong>{' '}
                {totalMass > 0 && typeof totalMass === 'number'
                  ? Number(totalMass).toFixed(2)
                  : '—'}{' '}
                kg
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="complete-task-form"
          variant="contained"
          disabled={isSubmitting || fields.length === 0}
        >
          {t('smelting.tasks.complete.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

