import { Routes, Route } from 'react-router';
import AppLayout from '../layout/AppLayout';
import ProtectedOutlet from './ProtectedOutlet';
import NotFound from '@/pages/OtherPage/NotFound';
import ReferenceUiPage from '@/pages/ReferenceUiPage';
import FeatureDevelopmentPage from '@/pages/OtherPage/FeatureDevelopmentPage';
import { OwnerDashboardPage, TenantPaymentPage } from '@/features/rekap-kos';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<OwnerDashboardPage />} />
      <Route path="/k/:token" element={<TenantPaymentPage />} />
      <Route path="/dashboard" element={<OwnerDashboardPage />} />
      {/* Protected routes: cek auth dulu, baru mount dashboard chrome (AppLayout) */}
      <Route element={<ProtectedOutlet />}>
        <Route element={<AppLayout />}>
        <Route path="/" element={<FeatureDevelopmentPage />} />
          
          
          <Route path="/reference-ui" element={<ReferenceUiPage />} />
          
        </Route>
      </Route>

      {/* Fallback Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
