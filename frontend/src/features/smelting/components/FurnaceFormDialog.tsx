import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { useLocale } from '../../../i18n';
import {
  useAlloyTypes,
  useCreateFurnace,
  useFurnaceTypes,
  useUpdateFurnace,
  buildFurnaceFormDefaults,
} from '../hooks';
import type { Furnace, FurnaceStatus } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  furnace?: Furnace;
}

type FormValues = ReturnType<typeof buildFurnaceFormDefaults>;

const statusOptions: FurnaceStatus[] = ['IN_SERVICE', 'MAINTENANCE'];

export const FurnaceFormDialog = ({ open, onClose, furnace }: Props) => {
  const { t } = useLocale();
  const { data: furnaceTypes } = useFurnaceTypes();
  const { data: alloyTypes } = useAlloyTypes();
  const createMutation = useCreateFurnace();
  const updateMutation = useUpdateFurnace();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: buildFurnaceFormDefaults(furnace),
  });

  useEffect(() => {
    reset(buildFurnaceFormDefaults(furnace));
  }, [furnace, reset]);

  const onSubmit = async (values: FormValues) => {
    const normalizeNumber = (input: number | string) =>
      Number(input ?? 0);

    const payload = {
      ...values,
      maxVolumeM3: normalizeNumber(values.maxVolumeM3),
      maxMassKg: normalizeNumber(values.maxMassKg),
      typicalSmeltingTimeMinutes: normalizeNumber(
        values.typicalSmeltingTimeMinutes,
      ),
    };
    if (furnace) {
      await updateMutation.mutateAsync({
        id: furnace.id,
        payload,
      });
    } else {
      await createMutation.mutateAsync(payload);
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {furnace
          ? t('smelting.furnaces.editTitle')
          : t('smelting.furnaces.createTitle')}
      </DialogTitle>
      <DialogContent dividers>
        <Box
          component="form"
          id="furnace-form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ mt: 1 }}
        >
          <Stack spacing={2}>
            <Controller
              name="name"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t('smelting.furnaces.fields.name')}
                  fullWidth
                />
              )}
            />
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Controller
                name="furnaceTypeId"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label={t('smelting.furnaces.fields.type')}
                    fullWidth
                  >
                    {furnaceTypes?.map((type) => (
                      <MenuItem key={type.id} value={type.id}>
                        {type.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label={t('smelting.furnaces.fields.status')}
                    fullWidth
                  >
                    {statusOptions.map((status) => (
                      <MenuItem key={status} value={status}>
                        {t(`smelting.furnaces.status.${status}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>
            <Controller
              name="supportedAlloyTypeIds"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>
                    {t('smelting.furnaces.fields.alloys')}
                  </InputLabel>
                  <Select
                    {...field}
                    value={field.value ?? []}
                    multiple
                    input={
                      <OutlinedInput
                        label={t('smelting.furnaces.fields.alloys')}
                      />
                    }
                    renderValue={(selected: string[]) => (
                      <Stack direction="row" flexWrap="wrap" gap={1}>
                        {selected.map((value) => {
                          const alloy = alloyTypes?.find((a) => a.id === value);
                          return (
                            <Chip key={value} label={alloy?.name ?? value} />
                          );
                        })}
                      </Stack>
                    )}
                  >
                    {alloyTypes?.map((alloy) => (
                      <MenuItem key={alloy.id} value={alloy.id}>
                        {alloy.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Controller
                name="maxVolumeM3"
                control={control}
                rules={{ min: 0 }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label={t('smelting.furnaces.fields.maxVolume')}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="maxMassKg"
                control={control}
                rules={{ min: 0 }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label={t('smelting.furnaces.fields.maxMass')}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="typicalSmeltingTimeMinutes"
                control={control}
                rules={{ min: 1 }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label={t('smelting.furnaces.fields.defaultTime')}
                    fullWidth
                  />
                )}
              />
            </Stack>
          </Stack>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          type="submit"
          form="furnace-form"
          variant="contained"
          disabled={isSubmitting}
        >
          {t('common.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

