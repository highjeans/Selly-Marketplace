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
    attemptSignIn: (
        email: string,
        password: string
    ) => Promise<{ success: boolean; error?: string }>;
    attemptResetPassword: (
        email: string
    ) => Promise<{ success: boolean; error?: string }>;

    logout: () => void;
}>({
    token: null,
    user: null,
    isLoggedIn: () => false,
    attemptSignUp: async () => {
        return { success: false };
    },
    attemptSignIn: async () => {
        return { success: false };
    },
    attemptResetPassword: async () => {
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

    /* eslint-disable @typescript-eslint/no-unused-vars */
    const attemptSignUp = async (
        _fullName: string,
        _email: string,
        _password: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        // return { success: false, error: 'This feature is not implemented' };
        return { success: true };
    };

    const attemptSignIn = async (
        _email: string,
        _password: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        setToken('token');
        localStorage.setItem('jwt', 'token');
        // return { success: false, error: 'This feature is not implemented' };
        return { success: true };
    };

    const attemptResetPassword = async (
        _email: string
    ): Promise<{
        success: boolean;
        error?: string;
    }> => {
        // return { success: false, error: 'This feature is not implemented' };
        return { success: true };
    };
    /* eslint-enable @typescript-eslint/no-unused-vars */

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
                attemptSignIn,
                attemptResetPassword,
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
