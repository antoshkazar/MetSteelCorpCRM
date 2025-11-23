import React from 'react';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CategoryIcon from '@mui/icons-material/Category';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import SettingsIcon from '@mui/icons-material/Settings';
import type { Translator } from './i18n';

export interface NavItem {
  label: string;
  path: string;
  icon: React.ReactElement;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const createNavigationSections = (t: Translator): NavSection[] => [
  {
    title: t('nav.dashboard'),
    items: [
      {
        label: t('nav.overview'),
        path: '/',
        icon: <DashboardIcon fontSize="small" />,
      },
    ],
  },
  {
    title: t('nav.smelting'),
    items: [
      {
        label: t('nav.furnaces'),
        path: '/smelting/furnaces',
        icon: <LocalFireDepartmentIcon fontSize="small" />,
      },
      {
        label: t('nav.tasks'),
        path: '/smelting/tasks',
        icon: <AssignmentIcon fontSize="small" />,
      },
    ],
  },
  {
    title: t('nav.operations'),
    items: [
      {
        label: t('nav.billets'),
        path: '/billets',
        icon: <CategoryIcon fontSize="small" />,
      },
      {
        label: t('nav.warehouseStructure'),
        path: '/warehouse/structure',
        icon: <WarehouseIcon fontSize="small" />,
      },
      {
        label: t('nav.warehousePlacement'),
        path: '/warehouse/placement',
        icon: <WarehouseIcon fontSize="small" />,
      },
      {
        label: t('nav.logistics'),
        path: '/logistics',
        icon: <LocalShippingIcon fontSize="small" />,
      },
      {
        label: t('nav.orders'),
        path: '/orders',
        icon: <ShoppingCartIcon fontSize="small" />,
      },
    ],
  },
  {
    title: t('nav.admin'),
    items: [
      {
        label: t('nav.reference'),
        path: '/admin/reference',
        icon: <SettingsIcon fontSize="small" />,
      },
    ],
  },
];

