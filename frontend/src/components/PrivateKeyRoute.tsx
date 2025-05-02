import { useAuth } from '@/hooks/useAuth';
import { Navigate, Outlet } from 'react-router';

function PrivateKeyRoute() {
    const auth = useAuth();
    if (!auth.token) return <Navigate to="/login" />;
    if (!auth.privateKey) return <Navigate to="/key-input" />;
    return <Outlet />;
}

export default PrivateKeyRoute;
