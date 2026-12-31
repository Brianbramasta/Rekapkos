import { Routes, Route } from 'react-router';
import ProtectedOutlet from './ProtectedOutlet';
import NotFound from '@/pages/OtherPage/NotFound';
import { OwnerDashboardPage, TenantPaymentPage } from '@/features/rekap-kos';
import { SignInPage } from '@/features/auth';
import { SuperAdminPage } from '@/features/super-admin';
import AdminOutlet from './AdminOutlet';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/signin" element={<SignInPage />} />
      <Route path="/k/:token" element={<TenantPaymentPage />} />
      {/* Protected routes: cek auth dulu, baru mount dashboard chrome (AppLayout) */}
      <Route element={<ProtectedOutlet />}>
        <Route path="/" element={<OwnerDashboardPage />} />
        <Route path="/dashboard" element={<OwnerDashboardPage />} />
      </Route>
      <Route element={<AdminOutlet />}>
        <Route path="/admin" element={<SuperAdminPage />} />
      </Route>

      {/* Fallback Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
