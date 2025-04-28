import env from '@/lib/env';
import { jwtDecode } from 'jwt-decode';
import { createContext, useEffect, useState } from 'react';

const AuthContext = createContext<{
    token: string | null;
    user: User | null;
    isLoggedIn: () => boolean;
    attemptSignUp: (
        fullName: string,
        email: string,
        password: string,
        secret: string
    ) => Promise<{
        success: boolean;
        data?: {
            activationToken: string;
        };
        error?: string;
    }>;
    attemptSignUpCallback: (
        token: string
    ) => Promise<{ success: boolean; error?: string }>;
    attemptSignIn: (
        email: string,
        password: string
    ) => Promise<{ success: boolean; error?: string }>;
    attemptResetPassword: (
        email: string
    ) => Promise<{ success: boolean; error?: string }>;
    attemptResetPasswordCallback: (
        password: string,
        token: string
    ) => Promise<{ success: boolean; error?: string }>;

    logout: () => void;
}>({
    token: null,
    user: null,
    isLoggedIn: () => false,
    attemptSignUp: async () => {
        return { success: false };
    },
    attemptSignUpCallback: async () => {
        return { success: false };
    },
    attemptSignIn: async () => {
        return { success: false };
    },
    attemptResetPassword: async () => {
        return { success: false };
    },
    attemptResetPasswordCallback: async () => {
        return { success: false };
    },
    logout: () => {},
});

type User = {
    id: string;
    email: string;
    roles: string[];
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setToken] = useState<string | null>(
        localStorage.getItem('jwt')
    );
    const [user, setUser] = useState<User | null>(null);

    const attemptSignUp = async (
        fullName: string,
        email: string,
        password: string,
        secret: string
    ): Promise<{
        success: boolean;
        data?: {
            activationToken: string;
        };
        error?: string;
    }> => {
        console.log(env.VITE_API_URL);
        const res = await fetch(env.VITE_API_URL + '/users/signup', {
            headers: {
                'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify({
                fullName: fullName,
                email: email,
                password: password,
                secret: secret,
            }),
        });

        if (!res.ok) {
            const text = res.headers.get('content-type')
                ? await res.text()
                : undefined;
            console.log(res.type);
            return { success: false, error: text || 'Failed to sign up' };
        }

        return { success: true, data: { activationToken: await res.text() } };
    };

    const attemptSignUpCallback = async (
        token: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        const res = await fetch(
            env.VITE_API_URL + '/users/signup/activate?token=' + token,
            {
                method: 'POST',
            }
        );

        if (!res.ok) {
            return { success: false, error: 'Failed to activate account' };
        }

        return { success: true };
    };

    const attemptSignIn = async (
        email: string,
        password: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        const res = await fetch(env.VITE_API_URL + '/users/login', {
            headers: {
                'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify({
                email: email,
                password: password,
            }),
        });

        if (!res.ok) {
            return { success: false, error: 'Failed to sign in' };
        }

        const body = (await res.json()) as { token: string };
        setToken(body.token);
        localStorage.setItem('jwt', body.token);

        return { success: true };
    };

    const attemptResetPassword = async (
        email: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        const res = await fetch(env.VITE_API_URL + '/users/reset-password', {
            headers: {
                'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify({
                email: email,
            }),
        });

        if (!res.ok) {
            return { success: false, error: 'Failed to reset password' };
        }

        return { success: true };
    };

    const attemptResetPasswordCallback = async (
        password: string,
        token: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        const res = await fetch(
            env.VITE_API_URL + '/users/reset-password/callback?' + token,
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                method: 'POST',
                body: JSON.stringify({
                    password: password,
                }),
            }
        );

        if (!res.ok) {
            return { success: false, error: 'Failed to reset password' };
        }

        return { success: true };
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('jwt');
    };

    useEffect(() => {
        const check = async () => {
            try {
                const res = await fetch(env.VITE_API_URL + '/users/check', {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                });

                if (!res.ok) {
                    setToken(null);
                    setUser(null);
                    localStorage.removeItem('jwt');
                    return;
                }

                const decoded: {
                    sub: string;
                    exp: number;
                    auth: string[];
                    iat: number;
                    id: string;
                } = jwtDecode(token!);

                setUser({
                    id: decoded.id,
                    email: decoded.sub,
                    roles: decoded.auth,
                });
            } catch (e) {
                console.error(e);
            }
        };

        if (token) check();
    }, [token]);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                isLoggedIn: () => token !== null,
                attemptSignUp,
                attemptSignUpCallback,
                attemptSignIn,
                attemptResetPassword,
                attemptResetPasswordCallback,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export { AuthContext };
export type { User };
export default AuthProvider;
