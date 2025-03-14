import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';

function SignUpActivate() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const hasMutated = useRef(false);
    const auth = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        if (!token || hasMutated.current || isLoading) return;
        hasMutated.current = true;

        (async () => {
            setIsLoading(true);
            try {
                const { success } = await auth.attemptSignUpCallback(token);
                if (success) {
                    setIsSuccess(true);
                } else {
                    setIsError(true);
                }
            } catch {
                setIsError(true);
            }
            setIsLoading(false);
        })();
    }, [token]);

    if (isLoading)
        return (
            <div className="flex flex-grow items-center justify-center">
                <Loader2 className="text-secondary-1 animate-spin" />
            </div>
        );

    if (isSuccess) return <Navigate to="/login" />;

    if (isError)
        return (
            <div className="flex flex-grow items-center justify-center">
                <div className="my-8 flex w-full max-w-sm flex-col">
                    <h1 className="text-secondary-2 text-3xl font-bold">
                        Activation failed
                    </h1>
                    <p className="text-secondary-1">An error occurred</p>
                </div>
            </div>
        );

    return null;
}

export default SignUpActivate;
