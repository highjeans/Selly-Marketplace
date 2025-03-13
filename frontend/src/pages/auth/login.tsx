import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';

import { useAuth } from '@/hooks/useAuth';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link, Navigate, redirect } from 'react-router';
import { z } from 'zod';
import { zPassword } from '@/pages/auth/signup';

const LoginFormData = z.object({
    email: z.string().email('Invalid email.'),
    password: zPassword,
});

type TLoginFormData = z.infer<typeof LoginFormData>;

function Login() {
    const {
        register,
        handleSubmit,
        setError,
        clearErrors,
        formState: { isSubmitting, isDirty, isValid, errors },
    } = useForm<TLoginFormData>({
        resolver: zodResolver(LoginFormData),
        mode: 'onChange',
        reValidateMode: 'onChange',
    });

    const auth = useAuth();

    const onSubmit: SubmitHandler<TLoginFormData> = async (data) => {
        const res = await auth.attemptSignIn(data.email, data.password);
        if (res.success) {
            redirect('/profile');
        } else {
            setError('root', {
                type: 'manual',
                message: res.error || 'An error occurred',
            });
        }
    };

    if (auth.isLoggedIn()) return <Navigate to="/profile" />;

    return (
        <div className="flex flex-grow items-center justify-center">
            <div className="my-8 flex w-full max-w-sm flex-col gap-4">
                <div className="flex flex-col">
                    <h1 className="text-secondary-1 text-2xl font-medium">
                        Login to your account
                    </h1>
                    <h2 className="text-secondary-2 text-sm">
                        Don't have an account yet?{' '}
                        <Link
                            to="/signup"
                            className="text-secondary-3 hover:text-secondary-2"
                        >
                            Sign up
                        </Link>
                    </h2>
                </div>
                <form
                    className="flex flex-col gap-4"
                    onSubmit={handleSubmit(onSubmit)}
                    onChange={() => clearErrors('root')}
                >
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            type="email"
                            placeholder="Your email"
                            disabled={isSubmitting}
                            {...register('email')}
                        />
                        {errors.email && (
                            <p className="text-red-1 text-sm">
                                {errors.email.message}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            type="password"
                            placeholder="Your password"
                            disabled={isSubmitting}
                            {...register('password')}
                        />
                        {errors.password && (
                            <p className="text-red-1 text-sm">
                                {errors.password.message}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-col gap-1">
                        <Button
                            variant="primary"
                            className="flex w-full items-center justify-center"
                            type="submit"
                            disabled={!isDirty || !isValid || isSubmitting}
                        >
                            {isSubmitting ? (
                                <Loader2
                                    width={20}
                                    height={20}
                                    className="animate-spin"
                                />
                            ) : (
                                'Login'
                            )}
                        </Button>
                        {errors.root && (
                            <p className="text-red-1 text-sm">
                                {errors.root.message}
                            </p>
                        )}
                    </div>
                    <Link
                        to="/forgot-password"
                        className="text-secondary-3 hover:text-secondary-2 text-sm"
                    >
                        Forgot your password?
                    </Link>
                </form>
            </div>
        </div>
    );
}

export default Login;
