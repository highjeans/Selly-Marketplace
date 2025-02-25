import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';

function Index() {
    const auth = useAuth();
    return (
        <>
            <p>Signed in?: {auth.isLoggedIn() ? 'Yes' : 'No'}</p>
            {auth.isLoggedIn() && (
                <div>
                    <p>Email: {auth.user?.email}</p>
                    <p>Roles: {auth.user?.roles.join(', ')}</p>
                    <Button onClick={auth.logout}>Sign Out</Button>
                </div>
            )}
        </>
    );
}

export default Index;
