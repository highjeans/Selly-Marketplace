import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { db, encryptPrivateKey, importKeyWithoutSalt } from '@/lib/util';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { DoorOpen } from 'lucide-react';

export default function KeyInput() {
    const auth = useAuth();
    const [params, setParams] = useSearchParams();
    if (params.get('userId')?.trim() === '') setParams({});
    if (auth.privateKey)
        return (
            <Navigate
                to={
                    '/messages' +
                    (params.has('userId') ? '/' + params.get('userId')! : '')
                }
            />
        );
    return <KeyInputPage userId={params.get('userId')} />;
}

const KeyInputPage: React.FC<{ userId: string | null }> = ({ userId }) => {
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
        window.location.href =
            env.VITE_PUBLIC_URL +
            '/key-input' +
            (userId ? `?userId=${userId}` : '');
    };

    useEffect(() => {
        (async () => {
            const pubKeyRes = await fetch(
                env.VITE_API_URL + '/users/publicKey?id=' + user?.id
            );
            if (!pubKeyRes.ok || (await pubKeyRes.text()).trim().length === 0) {
                navigate('/gen-key' + (userId ? `?userId=${userId}` : ''));
            }
        })();
    }, [user]);

    return (
        <div className="flex h-full w-full items-center justify-center">
            <div className="border-red-1 bg-primary-5 flex flex-col gap-2 rounded-lg border-2 p-2 md:flex-row md:items-end">
                <label className="text-secondary-1">
                    For security purposes, to continue you'll need to re-enter
                    the secret key you generated.
                    <br />
                    Paste it below and press "Continue":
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
                    className="w-full px-2 md:w-fit md:px-12"
                >
                    <DoorOpen
                        size={20}
                        className="float-left mr-2 inline"
                        aria-label="Continue"
                    />
                    Continue
                </Button>
            </div>
        </div>
    );
};
