import { useAuth } from '@/hooks/useAuth';
import { Navigate, Outlet, useParams } from 'react-router';

function PrivateKeyRoute() {
    const auth = useAuth();
    const { recepientId } = useParams();
    if (!auth.token) return <Navigate to="/login" />;
    console.log(recepientId);
    if (!auth.privateKey)
        return (
            <Navigate
                to={
                    '/key-input' + (recepientId ? `?userId=${recepientId}` : '')
                }
            />
        );
    return <Outlet />;
}

export default PrivateKeyRoute;
