import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';

import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { Link } from 'react-router';

function Login() {
    const [form, setForm] = useState<{
        email: string;
        password: string;
    }>({
        email: '',
        password: '',
    });
    const [formError, setFormError] = useState<string | null>(null);

    const auth = useAuth();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        auth.attemptSignIn(form.email, form.password);
    };

    return (
        <div className="flex flex-grow items-center justify-center">
            <div className="border-primary-2 flex min-w-md flex-col gap-2 rounded-lg border p-4">
                <h1 className="text-secondary-1 text-xl font-medium">
                    Sign in
                </h1>
                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    <div className="flex flex-col">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            type="string"
                            placeholder="Your email"
                            onChange={(e) => {
                                setFormError(null);
                                setForm({
                                    ...form,
                                    email: e.target.value as string,
                                });
                            }}
                        />
                    </div>
                    <div className="flex flex-col">
                        <Label htmlFor="email">Password</Label>
                        <Input
                            type="string"
                            placeholder="Your password"
                            onChange={(e) => {
                                setFormError(null);
                                setForm({
                                    ...form,
                                    password: e.target.value as string,
                                });
                            }}
                        />
                    </div>
                    <Button
                        variant="primary"
                        className="w-full"
                        disabled={!form.email || !form.password}
                        type="submit"
                    >
                        Sign In
                    </Button>
                    <p className="text-red-1 h-fit text-sm">{formError}</p>
                    <Link
                        to="/auth/reset-password"
                        className="text-secondary-3 hover:text-secondary-2 text-sm"
                    >
                        Reset your password
                    </Link>
                </form>
            </div>
        </div>
    );
}

export default Login;
