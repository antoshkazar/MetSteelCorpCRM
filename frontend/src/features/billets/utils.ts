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

export const getStatusSelectStyles = (status: BilletStatus) => {
  switch (status) {
    case 'COOLING':
      return {
        color: 'white',
        bgcolor: '#ff9800',
        hoverBgcolor: '#f57c00',
      };
    case 'ON_WAREHOUSE':
      return {
        color: 'rgba(0, 0, 0, 0.87)',
        bgcolor: '#ffc107',
        hoverBgcolor: '#ffb300',
      };
    case 'LOADING':
      return {
        color: 'white',
        bgcolor: '#2196f3',
        hoverBgcolor: '#1976d2',
      };
    case 'SHIPPED':
      return {
        color: 'white',
        bgcolor: '#4caf50',
        hoverBgcolor: '#388e3c',
      };
    default:
      return {
        color: undefined,
        bgcolor: undefined,
        hoverBgcolor: undefined,
      };
  }
};

