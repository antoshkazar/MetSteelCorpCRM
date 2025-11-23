import type { BilletStatus } from './types';

export const getStatusColor = (
  status: BilletStatus,
): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
  switch (status) {
    case 'COOLING':
      return 'warning'; // Оранжевый
    case 'ON_WAREHOUSE':
      return 'warning'; // Желтый
    case 'LOADING':
      return 'info'; // Синий
    case 'SHIPPED':
      return 'success'; // Зеленый
    default:
      return 'default';
  }
};

export const getStatusChipSx = (status: BilletStatus) => {
  if (status === 'COOLING') {
    // Оранжевый цвет для остывания
    return {
      bgcolor: '#ff9800',
      color: 'white',
      '&:hover': {
        bgcolor: '#f57c00',
      },
    };
  }
  if (status === 'ON_WAREHOUSE') {
    // Желтый цвет для склада
    return {
      bgcolor: '#ffc107',
      color: 'rgba(0, 0, 0, 0.87)',
      '&:hover': {
        bgcolor: '#ffb300',
      },
    };
  }
  return undefined;
};

