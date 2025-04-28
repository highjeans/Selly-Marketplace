import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { db, encryptPrivateKey, importKeyWithoutSalt } from '@/lib/util';
import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

export default function GenKey() {
    const auth = useAuth();
    if (auth.privateKey) return <Navigate to="/messages" />;
    return <GenKeyPage />;
}

const GenKeyPage: React.FC = () => {
    const [publicKey, setPublicKey] = useState<string>('');
    const [privateKey, setPrivateKey] = useState<string>('');
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const genKey = async () => {
        try {
            const newKeyPair = await window.crypto.subtle.generateKey(
                { name: 'ECDH', namedCurve: 'P-256' },
                true,
                ['deriveBits', 'deriveKey']
            );
            setPrivateKey(
                window.btoa(
                    String.fromCharCode(
                        ...new Uint8Array(
                            await window.crypto.subtle.exportKey(
                                'pkcs8',
                                newKeyPair.privateKey
                            )
                        )
                    )
                )
            );
            setPublicKey(
                window.btoa(
                    String.fromCharCode(
                        ...new Uint8Array(
                            await window.crypto.subtle.exportKey(
                                'spki',
                                newKeyPair.publicKey
                            )
                        )
                    )
                )
            );
        } catch (error) {
            console.error(error);
        }
    };

    async function saveKey() {
        const res = await fetch(env.VITE_API_URL + '/users/publicKey', {
            method: 'PUT',
            headers: {
                Authorization: 'Bearer ' + token,
            },
            body: publicKey,
        });
        if (!res.ok) {
            navigate('/key-input');
            return;
        }
        const { key, salt } = await importKeyWithoutSalt();
        await db.keys.put({
            id: user!.id,
            privateKey: await encryptPrivateKey(
                key,
                window.crypto.getRandomValues(new Uint8Array(16)),
                salt,
                privateKey
            ),
        });
        window.location.href = env.VITE_PUBLIC_URL + '/messages'; // Reload the page to load and verify the saved private key
    }

    useEffect(() => {
        (async () => {
            const pubKeyRes = await fetch(
                env.VITE_API_URL + '/users/publicKey?id=' + user?.id
            );
            if (pubKeyRes.ok) {
                navigate('/key-input');
            }
        })();
    }, [user]);

    return (
        <div className="flex h-full w-full flex-col items-center justify-center">
            <span className="w-3/4 text-center text-wrap break-words">
                {`Your private key is "${privateKey}".`}
                <br />
                <br />
                Make sure to save it in a secure location in case your browser
                tampers with it (very unlikely).
            </span>
            <br />
            <br />
            <button onClick={genKey}>Click to generate a new key</button>
            <button onClick={saveKey}>Click to save your private key</button>
        </div>
    );
};
