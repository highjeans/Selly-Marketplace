import { Jwt } from 'jsonwebtoken';
import { createContext, useState } from 'react';

const AuthContext = createContext<{
    jwt: Jwt | null;
    user: User | null;
    fetchUser: () => User | null;
    attemptSignUp: (
        fullName: string,
        email: string,
        password: string
    ) => { jwt: Jwt; user: User } | null;
    attemptSignIn: (
        email: string,
        password: string
    ) => { jwt: Jwt; user: User } | null;
    logout: () => void;
}>({
    jwt: null,
    user: null,
    fetchUser: () => null,
    attemptSignUp: () => null,
    attemptSignIn: () => null,
    logout: () => {},
});

type User = {
    userId: string;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [jwt, setJwt] = useState<Jwt | null>(null);
    const [user, setUser] = useState<User | null>(null);

    const fetchUser = (): User | null => {
        // todo: fetch user
        return null;
    };

    const attemptSignUp = (
        fullName: string,
        email: string,
        password: string
    ): { jwt: Jwt; user: User } | null => {
        // todo: attempt to sign up
        return null;
    };

    const attemptSignIn = (
        email: string,
        password: string
    ): { jwt: Jwt; user: User } | null => {
        // todo: attempt to login
        return null;
    };

    const logout = () => {
        setJwt(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                jwt,
                user,
                fetchUser,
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
