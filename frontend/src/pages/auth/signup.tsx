import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';

import { useAuth } from '@/hooks/useAuth';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router';
import { z } from 'zod';

const zPassword = z
    .string({ message: 'A password must be provided.' })
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
    .regex(/\d/, 'Password must contain at least one number.')
    .regex(
        /[@#$%^&+=]/,
        'Password must contain at least one of: @, #, $, %, ^, &, + or ='
    );
const SignUpFormData = z
    .object({
        fullName: z.string().min(1, 'A full name must be provided.'),
        email: z.string().email(),
        password: zPassword,
        confirmPassword: zPassword,
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
    });

type TSignUpFormData = z.infer<typeof SignUpFormData>;

function SignUp() {
    const {
        register,
        watch,
        handleSubmit,
        setError,
        clearErrors,
        formState: { isSubmitting, isDirty, isValid, errors },
    } = useForm<TSignUpFormData>({
        resolver: zodResolver(SignUpFormData),
    });

    const password = watch('password');
    const confirmPassword = watch('confirmPassword');

    useEffect(() => {
        if (password && password.length < 8) {
            setError('password', {
                type: 'manual',
                message: 'Password must be at least 8 characters',
            });
        } else {
            clearErrors('password');
        }
    }, [password, setError, clearErrors]);

    useEffect(() => {
        if (password && confirmPassword && password !== confirmPassword) {
            setError('confirmPassword', {
                type: 'manual',
                message: 'Passwords do not match',
            });
        } else {
            clearErrors('confirmPassword');
        }
    }, [password, confirmPassword, setError, clearErrors]);

    const auth = useAuth();
    const navigate = useNavigate();

    const onSubmit: SubmitHandler<TSignUpFormData> = async (data) => {
        const res = await auth.attemptSignUp(
            data.fullName,
            data.email,
            data.password
        );

        if (res.success) {
            navigate('/signup/success?token=' + res.data?.activationToken);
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
                        Sign up a new account
                    </h1>
                    <h2 className="text-secondary-2 text-sm">
                        Already have an account?{' '}
                        <Link
                            to="/login"
                            className="text-secondary-3 hover:text-secondary-2"
                        >
                            Login
                        </Link>
                    </h2>
                </div>
                <form
                    className="flex flex-col gap-4"
                    onSubmit={handleSubmit(onSubmit)}
                    onChange={() => clearErrors('root')}
                >
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                            type="text"
                            placeholder="Your full name"
                            disabled={isSubmitting}
                            {...register('fullName')}
                        />
                        {errors.fullName && (
                            <p className="text-red-1 text-sm">
                                {errors.fullName.message}
                            </p>
                        )}
                    </div>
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
                        <Label htmlFor="confirmPassword">
                            Confirm Password
                        </Label>
                        <Input
                            type="password"
                            placeholder="Confirm your password"
                            disabled={isSubmitting}
                            {...register('confirmPassword')}
                        />
                        {errors.confirmPassword && (
                            <p className="text-red-1 text-sm">
                                {errors.confirmPassword.message}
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
                                'Sign Up'
                            )}
                        </Button>
                        {errors.root && (
                            <p className="text-red-1 text-sm">
                                {errors.root.message}
                            </p>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SignUp;
