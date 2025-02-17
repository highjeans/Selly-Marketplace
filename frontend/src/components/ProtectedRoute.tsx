import { useAuth } from '@/hooks/useAuth';
import { Navigate, Outlet } from 'react-router';

function ProtectedRoute() {
    const auth = useAuth();
    if (!auth.token) return <Navigate to="/login" />;
    return <Outlet />;
}

export default ProtectedRoute;
