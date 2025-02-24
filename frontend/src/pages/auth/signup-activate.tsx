import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import { useMutation } from 'react-query';
import { Navigate, useSearchParams } from 'react-router';

function SignUpActivate() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const auth = useAuth();
    const mutation = useMutation<void, Error, string>({
        mutationFn: async (token: string) => {
            const { success, error } = await auth.attemptSignUpCallback(token);
            if (!success) throw new Error(error);
        },
    });

    useEffect(() => {
        if (
            !token ||
            mutation.isLoading ||
            mutation.isSuccess ||
            mutation.isError
        )
            return;
        mutation.mutate(token);
    }, [token, mutation]);

    if (mutation.isSuccess) return <Navigate to="/login" />;

    if (mutation.isError)
        return (
            <div className="flex flex-grow items-center justify-center">
                <div className="my-8 flex w-full max-w-sm flex-col">
                    <h1 className="text-secondary-2 text-3xl font-bold">
                        Activation failed
                    </h1>
                    <p className="text-secondary-1">
                        {mutation.error.message || 'An error occurred'}
                    </p>
                </div>
            </div>
        );

    return null; // Renders nothing while mutation is in progress
}

export default SignUpActivate;
