import { createContext, useEffect, useState } from 'react';

const AuthContext = createContext<{
    token: string | null;
    user: User | null;
    attemptSignUp: (
        fullName: string,
        email: string,
        password: string
    ) => boolean;
    attemptSignIn: (email: string, password: string) => boolean;
    logout: () => void;
}>({
    token: null,
    user: null,
    attemptSignUp: () => false,
    attemptSignIn: () => false,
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

    const attemptSignUp = (
        fullName: string,
        email: string,
        password: string
    ): boolean => {
        return false;
    };

    const attemptSignIn = (email: string, password: string): boolean => {
        return false;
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
                attemptSignUp,
                attemptSignIn,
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
