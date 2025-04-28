import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { db, encryptPrivateKey, importKeyWithoutSalt } from '@/lib/util';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';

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
        const { key, salt } = await importKeyWithoutSalt();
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
            <div className="border-red-1 bg-primary-5 flex flex-col gap-2 rounded-lg border-2 p-2 md:flex-row md:items-end">
                <label className="text-secondary-1">
                    Your browser tampered with the saved private key. <br />
                    Remember the string of text you saved when generating a key?{' '}
                    <br />
                    Paste that below and click "Save".
                    <br />
                    <Input
                        type="text"
                        className="h-fit py-2.5 text-sm"
                        value={privateKeyInput}
                        onChange={(e) => setPrivateKeyInput(e.target.value)}
                    />
                </label>
                <Button
                    onClick={save}
                    variant="primary"
                    className="w-full md:w-fit"
                >
                    Save
                </Button>
            </div>
        </div>
    );
};
