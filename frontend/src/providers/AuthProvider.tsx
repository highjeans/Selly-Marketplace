import { Jwt } from 'jsonwebtoken';
import { createContext, useState } from 'react';

const AuthContext = createContext<{
    jwt: Jwt | null;
    user: User | null;
}>({
    jwt: null,
    user: null,
});

type User = {
    userId: string;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [jwt, setJwt] = useState<Jwt | null>(null);
    const [user, setUser] = useState<User | null>(null);

    return (
        <AuthContext.Provider
            value={{
                jwt: jwt,
                user: user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export { AuthContext };
export type { User };
export default AuthProvider;
