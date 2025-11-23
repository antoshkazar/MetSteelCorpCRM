import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useState } from 'react';
import type { Warehouse, WarehouseCell } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  warehouses?: Warehouse[];
  isLoading: boolean;
}

const CellCard = ({ cell }: { cell: WarehouseCell }) => {
  const loadPct = cell.maxLoadKg
    ? Math.min(
        100,
        Math.round(((cell.currentLoadKg ?? 0) / cell.maxLoadKg) * 100),
      )
    : 0;
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1}>
        <Typography variant="subtitle1" fontWeight={600}>
          {cell.code}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {cell.lengthMm} × {cell.widthMm} × {cell.heightMm} mm
        </Typography>
        <Typography variant="body2">
          Load: {cell.currentLoadKg?.toLocaleString() ?? 0} /{' '}
          {cell.maxLoadKg?.toLocaleString()} kg
        </Typography>
        <LinearProgress
          variant="determinate"
          value={loadPct}
          sx={{ height: 8, borderRadius: 5 }}
        />
        <Typography variant="caption" color="text.secondary">
          Utilization {loadPct}%
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Billets: {cell.placedBilletsCount ?? '—'}
        </Typography>
      </Stack>
    </Paper>
  );
};

export const WarehouseStructureView = ({ warehouses, isLoading }: Props) => {
  const { t } = useLocale();
  const [expanded, setExpanded] = useState<string | false>(false);

  if (isLoading) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography>{t('warehouse.structure.loading')}</Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={2}>
      {warehouses?.map((warehouse) => (
        <Accordion
          key={warehouse.id}
          expanded={expanded === warehouse.id}
          onChange={(_event, isExpanded) =>
            setExpanded(isExpanded ? warehouse.id : false)
          }
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={1}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              sx={{ width: '100%' }}
            >
              <Typography variant="h6">{warehouse.name}</Typography>
              <Chip
                size="small"
                label={`${warehouse.zones?.length ?? 0} ${t('warehouse.structure.zones')}`}
              />
            </Stack>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              {warehouse.zones?.map((zone) => (
                <Paper key={zone.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack spacing={1}>
                    <Stack
                      direction={{ xs: 'column', md: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ xs: 'flex-start', md: 'center' }}
                    >
                      <Typography variant="subtitle1" fontWeight={600}>
                        {zone.code}
                      </Typography>
                      <Chip
                        size="small"
                        label={t(`warehouse.zonePurpose.${zone.purpose ?? 'STORAGE'}`)}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {zone.description ?? t('warehouse.structure.noDescription')}
                    </Typography>
                    {zone.cells && zone.cells.length > 0 ? (
                      <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2}
                        flexWrap="wrap"
                      >
                        {zone.cells.map((cell) => (
                          <CellCard key={cell.id} cell={cell} />
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        {t('warehouse.structure.noCells')}
                      </Typography>
                    )}
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      ))}
    </Stack>
  );
};

