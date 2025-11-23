import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { useState } from 'react';
import type { Furnace } from '../../smelting/types';
import { useLocale } from '../../../i18n';
import { FurnaceFormDialog } from './FurnaceFormDialog';

interface FurnaceListProps {
  data?: Furnace[];
  isLoading: boolean;
}

export const FurnaceList = ({ data, isLoading }: FurnaceListProps) => {
  const { t } = useLocale();
  const [selected, setSelected] = useState<Furnace | null>(null);
  const [open, setOpen] = useState(false);

  const handleEdit = (furnace: Furnace) => {
    setSelected(furnace);
    setOpen(true);
  };

  const handleCreate = () => {
    setSelected(null);
    setOpen(true);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        gap={2}
        mb={3}
      >
        <Box>
          <Typography variant="h5">{t('smelting.furnaces.title')}</Typography>
          <Typography color="text.secondary">
            {t('smelting.furnaces.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          {t('smelting.furnaces.add')}
        </Button>
      </Stack>
      {isLoading ? (
        <Stack alignItems="center" py={6}>
          <CircularProgress />
        </Stack>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('smelting.furnaces.columns.name')}</TableCell>
              <TableCell>{t('smelting.furnaces.columns.type')}</TableCell>
              <TableCell>{t('smelting.furnaces.columns.capacity')}</TableCell>
              <TableCell>{t('smelting.furnaces.columns.status')}</TableCell>
              <TableCell align="right">{t('common.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data?.map((furnace) => (
              <TableRow key={furnace.id} hover>
                <TableCell>
                  <Typography fontWeight={600}>{furnace.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('smelting.furnaces.supports', {
                      count: furnace.supportedAlloyTypes?.length ?? 0,
                    })}
                  </Typography>
                </TableCell>
                <TableCell>{furnace.furnaceType?.name ?? '—'}</TableCell>
                <TableCell>
                  {furnace.maxVolumeM3.toLocaleString()} m³ ·{' '}
                  {furnace.maxMassKg.toLocaleString()} kg
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={t(`smelting.furnaces.status.${furnace.status}`)}
                    color={
                      furnace.status === 'IN_SERVICE' ? 'success' : 'warning'
                    }
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleEdit(furnace)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {open && (
        <FurnaceFormDialog
          open={open}
          onClose={() => setOpen(false)}
          furnace={selected ?? undefined}
        />
      )}
    </Paper>
  );
};

