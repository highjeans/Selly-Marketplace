import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';
import { zPassword } from './signup';

type ForgotPasswordFormData = {
    password: string;
};

function ForgotPasswordActivate() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const auth = useAuth();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormData>();

    const onSubmit = async (data: ForgotPasswordFormData) => {
        if (!token) return;
        setIsSubmitting(true);

        if (!zPassword.safeParse(data.password).success) {
            setError('Invalid password');
            setIsSubmitting(false);
            return;
        }

        try {
            const { success } = await auth.attemptResetPasswordCallback(
                data.password,
                token
            );
            if (success) {
                setIsSuccess(true);
            } else {
                setError('Failed to reset password');
            }
        } catch (error) {
            console.error('Error resetting password:', error);
            setError('Failed to reset password');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!token) {
        return (
            <div className="flex flex-grow items-center justify-center">
                <div className="my-8 flex w-full max-w-sm flex-col">
                    <h1 className="text-secondary-2 text-3xl font-bold">
                        Invalid Link
                    </h1>
                    <p className="text-secondary-1">Token is missing.</p>
                </div>
            </div>
        );
    }

    if (isSuccess) return <Navigate to="/login" />;

    return (
        <div className="flex flex-grow items-center justify-center">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="my-8 flex w-full max-w-sm flex-col gap-2"
            >
                <h1 className="text-secondary-2 text-2xl font-bold">
                    Set New Password
                </h1>

                <Label htmlFor="password">New Password</Label>
                <Input
                    type="password"
                    placeholder="New Password"
                    {...register('password', {
                        required: 'Password is required',
                    })}
                    disabled={isSubmitting}
                />
                {errors.password && (
                    <span className="text-sm text-red-500">
                        {errors.password.message}
                    </span>
                )}

                {error && <span className="text-red-1 text-sm">{error}</span>}

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full"
                >
                    {isSubmitting ? 'Submitting...' : 'Reset Password'}
                </Button>
            </form>
        </div>
    );
}

export default ForgotPasswordActivate;
