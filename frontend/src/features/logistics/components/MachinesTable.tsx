import {
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Stack,
  Typography,
  LinearProgress,
  CircularProgress,
  Button,
} from '@mui/material';
import type { Machine } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  machines?: Machine[];
  isLoading: boolean;
  onAdd?: () => void;
}

export const MachinesTable = ({ machines, isLoading, onAdd }: Props) => {
  const { t } = useLocale();
  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        gap={1}
        mb={2}
      >
        <Typography variant="h6">{t('logistics.machines.title')}</Typography>
        <Chip
          size="small"
          label={`${machines?.length ?? 0} ${t('logistics.machines.count')}`}
          color="default"
        />
        {onAdd && (
          <Button variant="contained" size="small" onClick={onAdd}>
            {t('logistics.machines.add')}
          </Button>
        )}
      </Stack>
      {isLoading ? (
        <Stack alignItems="center" py={4}>
          <CircularProgress />
        </Stack>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('logistics.machines.columns.type')}</TableCell>
              <TableCell>{t('logistics.machines.columns.reg')}</TableCell>
              <TableCell>{t('logistics.machines.columns.body')}</TableCell>
              <TableCell>{t('logistics.machines.columns.payload')}</TableCell>
              <TableCell>{t('logistics.machines.columns.status')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {machines?.map((machine) => (
              <TableRow key={machine.id} hover>
                <TableCell>{machine.machineType}</TableCell>
                <TableCell>{machine.registrationNumber}</TableCell>
                <TableCell>
                  {machine.bodyLengthMm} × {machine.bodyWidthMm} ×{' '}
                  {machine.bodyHeightMm}
                </TableCell>
                <TableCell>{machine.loadCapacityKg?.toLocaleString()}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={t(`logistics.machines.status.${machine.status}`)}
                    color={
                      machine.status === 'AVAILABLE'
                        ? 'success'
                        : machine.status === 'MAINTENANCE'
                          ? 'warning'
                          : 'info'
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {isLoading && <LinearProgress />}
    </Paper>
  );
};
