import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/util';
import React, { useState } from 'react';

const GenKey: React.FC = () => {
    const [publicKey, setPublicKey] = useState<string>('');
    const { user } = useAuth();
    const genKey = async () => {
        try {
            await db.keys.delete(user!.id);
            const newKeyPair = await window.crypto.subtle.generateKey(
                { name: 'ECDH', namedCurve: 'P-256' },
                true,
                ['deriveBits', 'deriveKey']
            );
            const privateKey = window.btoa(
                String.fromCharCode(
                    ...new Uint8Array(
                        await window.crypto.subtle.exportKey(
                            'pkcs8',
                            newKeyPair.privateKey
                        )
                    )
                )
            );
            await db.keys.add({ id: user!.id, privateKey });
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

    return (
        <div className="flex h-full w-full items-center justify-center">
            Your public key is {publicKey}. Reload the page and check console
            logs to see if verifying worked.
            <button onClick={genKey}>Click to generate new key</button>
        </div>
    );
};

export default GenKey;
