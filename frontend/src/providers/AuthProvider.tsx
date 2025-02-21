import env from '@/lib/env';
import { createContext, useEffect, useState } from 'react';

const AuthContext = createContext<{
    token: string | null;
    user: User | null;
    isLoggedIn: () => boolean;
    attemptSignUp: (
        fullName: string,
        email: string,
        password: string
    ) => Promise<{ success: boolean; error?: string }>;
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
    userId: string;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setToken] = useState<string | null>(
        localStorage.getItem('jwt')
    );
    const [user, setUser] = useState<User | null>(null);

    const attemptSignUp = async (
        fullName: string,
        email: string,
        password: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        const res = await fetch(env.VITE_API_URL + '/users/signup', {
            headers: {
                'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify({
                fullName: fullName,
                email: email,
                password: password,
            }),
        });

        if (!res.ok) {
            return { success: false, error: 'Failed to sign up' };
        }

        return { success: true };
    };

    const attemptSignUpCallback = async (
        token: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        const res = await fetch(
            env.VITE_API_URL + '/users/signup/callback?' + token,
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
        const res = await fetch(env.VITE_API_URL + '/users/signup', {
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

        const body = await res.json();

        setToken(body.jwt);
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
        // fetch user. if jwt is invalid, clear jwt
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
