import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/presentation/stores/useAuthStore';

export default function AdminOutlet() {
  const user = useAuthStore((state) => state.user);
  if (!user) return <Navigate to="/signin" replace />;
  if (!user.is_admin) return <Navigate to="/" replace />;
  return <Outlet />;
}
