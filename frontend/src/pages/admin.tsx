import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router';

function Admin() {
    const auth = useAuth();
    if (!auth.isLoggedIn() || auth.user?.roles.indexOf('ROLE_ADMIN') === -1)
        return <Navigate to="/" />;

    return (
        <>
            <p>Admin Page</p>
        </>
    );
}

export default Admin;
