import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockIcon from '@mui/icons-material/Lock';
import BlockIcon from '@mui/icons-material/Block';
import { useState } from 'react';
import type { Warehouse, WarehouseCell, WarehouseZone } from '../types';
import { useLocale } from '../../../i18n';

interface Props {
  warehouses?: Warehouse[];
  isLoading: boolean;
  onEditWarehouse?: (warehouse: Warehouse) => void;
  onEditZone?: (zone: WarehouseZone) => void;
  onEditCell?: (cell: WarehouseCell) => void;
}

const CellCard = ({ cell, onEdit }: { cell: WarehouseCell; onEdit?: (cell: WarehouseCell) => void }) => {
  const { t } = useLocale();
  const loadPct = cell.maxLoadKg
    ? Math.min(
        100,
        Math.round(((cell.currentLoadKg ?? 0) / cell.maxLoadKg) * 100),
      )
    : 0;
  
  const getStatusIcon = () => {
    const status = cell.status ?? 'AVAILABLE';
    switch (status) {
      case 'AVAILABLE':
        return <CheckCircleIcon sx={{ color: 'success.main', fontSize: 20 }} />;
      case 'RESERVED':
        return <LockIcon sx={{ color: 'warning.main', fontSize: 20 }} />;
      case 'BLOCKED':
        return <BlockIcon sx={{ color: 'error.main', fontSize: 20 }} />;
      default:
        return null;
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, width: '100%', height: '100%' }}>
      <Stack spacing={1}>
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            {getStatusIcon()}
            <Typography variant="subtitle1" fontWeight={600}>
              {cell.code}
            </Typography>
          </Stack>
          {onEdit && (
            <IconButton
              size="small"
              onClick={() => onEdit(cell)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {cell.lengthMm} × {cell.widthMm} × {cell.heightMm} mm
        </Typography>
        <Typography variant="body2">
          {t('warehouse.cell.load')}: {cell.currentLoadKg?.toLocaleString() ?? 0} /{' '}
          {cell.maxLoadKg?.toLocaleString()} kg
        </Typography>
        <LinearProgress
          variant="determinate"
          value={loadPct}
          sx={{ height: 8, borderRadius: 5 }}
        />
        <Typography variant="caption" color="text.secondary">
          {t('warehouse.cell.utilization')} {loadPct}%
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t('warehouse.cell.billets')}: {cell.placedBilletsCount ?? '—'}
        </Typography>
      </Stack>
    </Paper>
  );
};

export const WarehouseStructureView = ({ warehouses, isLoading, onEditWarehouse, onEditZone, onEditCell }: Props) => {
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
              {onEditWarehouse && (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditWarehouse(warehouse);
                  }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              )}
            </Stack>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              {warehouse.zones?.map((zone) => (
                <Paper
                  key={zone.id}
                  variant="outlined"
                  sx={{
                    p: 2,
                    bgcolor: 'background.default',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Stack spacing={1}>
                    <Stack
                      direction={{ xs: 'column', md: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ xs: 'flex-start', md: 'center' }}
                    >
                      <Typography variant="subtitle1" fontWeight={600}>
                        {zone.code}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          size="small"
                          label={t(`warehouse.zonePurpose.${zone.purpose ?? 'STORAGE'}`)}
                        />
                        {onEditZone && (
                          <IconButton
                            size="small"
                            onClick={() => onEditZone(zone)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {zone.description ?? t('warehouse.structure.noDescription')}
                    </Typography>
                    {zone.cells && zone.cells.length > 0 ? (
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'repeat(2, 1fr)',
                            md: 'repeat(3, 1fr)',
                            lg: 'repeat(4, 1fr)',
                          },
                          gap: 2,
                        }}
                      >
                        {zone.cells.map((cell) => (
                          <CellCard key={cell.id} cell={cell} onEdit={onEditCell} />
                        ))}
                      </Box>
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

