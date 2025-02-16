import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';

function Index() {
    const auth = useAuth();
    return (
        <>
            <Button onClick={auth.logout}>Sign Out</Button>
        </>
    );
}

export default Index;
