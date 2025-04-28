import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { db, encryptPrivateKey, importKeyWithoutSalt } from '@/lib/util';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

export default function KeyInput() {
    const auth = useAuth();
    if (auth.privateKey) return <Navigate to="/messages" />;
    return <KeyInputPage />;
}

const KeyInputPage: React.FC = () => {
    const [privateKeyInput, setPrivateKeyInput] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    const save = async () => {
        console.log('importing key');
        const { key, salt } = await importKeyWithoutSalt();
        console.log('encrypting private key');
        await db.keys.put({
            id: user!.id,
            privateKey: await encryptPrivateKey(
                key,
                window.crypto.getRandomValues(new Uint8Array(16)),
                salt,
                privateKeyInput
            ),
        });
        window.location.href = env.VITE_PUBLIC_URL + '/key-input';
    };

    useEffect(() => {
        (async () => {
            const pubKeyRes = await fetch(
                env.VITE_API_URL + '/users/publicKey?id=' + user?.id
            );
            if (!pubKeyRes.ok) {
                navigate('/gen-key');
            }
        })();
    }, [user]);

    return (
        <div className="flex h-full w-full items-center justify-center">
            <label>
                Your browser tampered with the saved private key. Remember the
                string of text you saved when generating a key? Paste that in
                the text box below and click "Save". If it is valid, you will be
                redirected to the home page.
                <input
                    type="text"
                    className="border-secondary-1 border px-2 py-1"
                    value={privateKeyInput}
                    onChange={(e) => setPrivateKeyInput(e.target.value)}
                />
            </label>
            <button
                className="text-secondary-1 border-secondary-1 border px-2 py-1"
                onClick={save}
            >
                Save
            </button>
        </div>
    );
};
