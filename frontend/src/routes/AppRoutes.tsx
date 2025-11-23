import { Route, Routes } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import FurnacesPage from '../pages/FurnacesPage';
import SmeltingTasksPage from '../pages/SmeltingTasksPage';
import BilletsPage from '../pages/BilletsPage';
import WarehouseStructurePage from '../pages/WarehouseStructurePage';
import PlacementSuggestionPage from '../pages/PlacementSuggestionPage';
import LogisticsPage from '../pages/LogisticsPage';
import OrdersPage from '../pages/OrdersPage';
import ReferenceDataPage from '../pages/ReferenceDataPage';
import LoginPage from '../pages/LoginPage';
import { ProtectedLayout } from '../components/ProtectedLayout';

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<ProtectedLayout />}>
      <Route index element={<DashboardPage />} />
      <Route path="/smelting/furnaces" element={<FurnacesPage />} />
      <Route path="/smelting/tasks" element={<SmeltingTasksPage />} />
      <Route path="/billets" element={<BilletsPage />} />
      <Route path="/warehouse/structure" element={<WarehouseStructurePage />} />
      <Route path="/warehouse/placement" element={<PlacementSuggestionPage />} />
      <Route path="/logistics" element={<LogisticsPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/admin/reference" element={<ReferenceDataPage />} />
    </Route>
  </Routes>
);

export default AppRoutes;

