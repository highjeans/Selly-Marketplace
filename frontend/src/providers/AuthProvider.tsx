import env from '@/lib/env';
import { db, importKeyWithSalt, KEY } from '@/lib/util';
import { jwtDecode } from 'jwt-decode';
import { createContext, useEffect, useState } from 'react';

async function decrypt(rawKey: string, message: string): Promise<string> {
    const data = Uint8Array.from(window.atob(message), (c) => c.charCodeAt(0));
    const salt = data.subarray(0, 16);
    const iv = data.subarray(salt.length, salt.length + 16);
    const cipherText = data.subarray(salt.length + iv.length);
    const importedKey = await window.crypto.subtle.importKey(
        'raw',
        Uint8Array.from(rawKey, (c) => c.charCodeAt(0)),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
    );
    const key = await importKeyWithSalt(importedKey, salt);
    return String.fromCharCode(
        ...new Uint8Array(
            await window.crypto.subtle.decrypt(
                { name: 'AES-GCM', iv },
                key,
                cipherText
            )
        )
    );
}

const AuthContext = createContext<{
    token: string | null;
    user: User | null;
    privateKey: CryptoKey | null;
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
    privateKey: null,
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
    const [privateKey, setPrivateKey] = useState<CryptoKey | null>(null);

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
        setPrivateKey(null);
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
                    return false;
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
                return true;
            } catch (e) {
                console.error(e);
                return false;
            }
        };

        if (token) check();
    }, [token]);

    useEffect(() => {
        const verifyPublicKey = async () => {
            if (user === null) return;
            let privKey = (await db.keys.get(user.id))?.privateKey;
            if (!privKey) {
                console.error('No private key found');
                setPrivateKey(null);
                return;
            }
            privKey = await decrypt(KEY, privKey);
            const intFromByteArray = function (arr: Uint8Array): number {
                let num = 0;
                for (let index = 0; index < arr.length; index++) {
                    const element = arr[index];
                    num <<= 8;
                    num += element;
                }
                return num;
            };
            const privateKey = await window.crypto.subtle.importKey(
                'pkcs8',
                Uint8Array.from(window.atob(privKey), (c) => c.charCodeAt(0)),
                { name: 'ECDH', namedCurve: 'P-256' },
                true,
                ['deriveBits', 'deriveKey']
            );
            return new Promise<void>((resolve, _) => {
                const websocket = new WebSocket(
                    `${env.VITE_API_URL}/crypto?id=${user.id}`
                );
                websocket.onmessage = async (event) => {
                    if (typeof event.data === 'string') {
                        const decodedMessage = Uint8Array.from(
                            window.atob(event.data),
                            (c) => c.charCodeAt(0)
                        );
                        const serverPublicKeyLength = intFromByteArray(
                            decodedMessage.subarray(0, 4)
                        );
                        const serverPublicKeyBytes = decodedMessage.subarray(
                            4,
                            serverPublicKeyLength + 4
                        );

                        const serverPublicKey =
                            await window.crypto.subtle.importKey(
                                'spki',
                                serverPublicKeyBytes,
                                { name: 'ECDH', namedCurve: 'P-256' },
                                false,
                                []
                            );
                        const iv = decodedMessage.subarray(
                            4 + serverPublicKeyLength,
                            4 + serverPublicKeyLength + 16
                        );
                        const cipherText = decodedMessage.subarray(
                            4 + serverPublicKeyLength + 16
                        );

                        const rawSharedSecret =
                            await window.crypto.subtle.deriveBits(
                                { name: 'ECDH', public: serverPublicKey },
                                privateKey,
                                256
                            );
                        const sharedSecret =
                            await window.crypto.subtle.importKey(
                                'raw',
                                rawSharedSecret,
                                { name: 'AES-CBC' },
                                false,
                                ['decrypt']
                            );

                        const plaintext = String.fromCharCode(
                            ...new Uint8Array(
                                await window.crypto.subtle.decrypt(
                                    { name: 'AES-CBC', iv },
                                    sharedSecret,
                                    cipherText
                                )
                            )
                        );
                        websocket.send(plaintext);
                    } else {
                        console.error('Malformed message.');
                        websocket.close();
                    }
                };
                websocket.onclose = (event) => {
                    switch (event.code) {
                        case 1000:
                            setPrivateKey(privateKey);
                            console.log('Successfully verified private key.');
                            break;
                        case 1003:
                            setPrivateKey(null);
                            console.error('Invalid private key.');
                            break;
                        case 1011:
                            setPrivateKey(null);
                            console.error('There was an error on our end.');
                            break;
                        case 3003:
                            setPrivateKey(null);
                            console.error(
                                'Public key is not saved in the server'
                            );
                            break;
                        default:
                            setPrivateKey(null);
                            console.error(
                                `Unexepected error occurred with code ${event.code}.`
                            );
                    }
                    resolve();
                };
            });
        };
        verifyPublicKey();
    }, [user]);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                privateKey,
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
