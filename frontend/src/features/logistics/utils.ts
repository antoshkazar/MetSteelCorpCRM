import type { TripStatus } from './types';

export const getTripStatusSelectStyles = (status: TripStatus) => {
  switch (status) {
    case 'PLANNED':
      return {
        color: 'rgba(0, 0, 0, 0.87)',
        bgcolor: '#e0e0e0',
        hoverBgcolor: '#bdbdbd',
      };
    case 'APPROVED':
      return {
        color: 'white',
        bgcolor: '#2196f3',
        hoverBgcolor: '#1976d2',
      };
    case 'IN_PROGRESS':
      return {
        color: 'white',
        bgcolor: '#ff9800',
        hoverBgcolor: '#f57c00',
      };
    case 'COMPLETED':
      return {
        color: 'white',
        bgcolor: '#4caf50',
        hoverBgcolor: '#388e3c',
      };
    case 'CANCELLED':
      return {
        color: 'white',
        bgcolor: '#f44336',
        hoverBgcolor: '#d32f2f',
      };
    default:
      return {
        color: undefined,
        bgcolor: undefined,
        hoverBgcolor: undefined,
      };
  }
};
