import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { db, encryptPrivateKey, importKeyWithoutSalt } from '@/lib/util';
import { CheckIcon, KeyRound, RotateCcw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { twMerge } from 'tailwind-merge';

export default function GenKey() {
    const auth = useAuth();
    const [params, setParams] = useSearchParams();
    if (params.get('userId')?.trim() === '') setParams({});
    console.log(params.get('userId'));
    if (auth.privateKey)
        return (
            <Navigate
                to={
                    '/messages' +
                    (params.has('userId') ? '/' + params.get('userId')! : '')
                }
            />
        );
    return <GenKeyPage userId={params.get('userId')} />;
}

const GenKeyPage: React.FC<{ userId: string | null }> = ({ userId }) => {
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
            navigate('/key-input' + (userId ? `?userId=${userId}` : ''));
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
        window.location.href =
            env.VITE_PUBLIC_URL + '/messages' + (userId ? `/${userId}` : ''); // Reload the page to load and verify the saved private key
    }

    useEffect(() => {
        (async () => {
            const pubKeyRes = await fetch(
                env.VITE_API_URL + '/users/publicKey?id=' + user?.id
            );
            if (pubKeyRes.ok && (await pubKeyRes.text()).trim().length !== 0) {
                navigate('/key-input' + (userId ? `?userId=${userId}` : ''));
            }
        })();
    }, [user]);

    const keyIcon = !privateKey ? (
        <KeyRound
            size={20}
            className="float-left mr-2 inline"
            aria-label="Generate Key"
        />
    ) : (
        <RotateCcw
            size={20}
            className="float-left mr-2 inline"
            aria-label="Generate a new Key"
        />
    );

    const clickKey = () => {
        navigator.clipboard.writeText(privateKey);
        toast.success('Copied!');
    };

    return (
        <div className="text-secondary-1 flex h-full w-full flex-col items-center justify-center">
            <p className="w-3/4 text-center text-wrap break-words">
                To use our encrypted messaging you need a secret key.
                <br />
                Never tell anyone this key because they could use it to
                impersonate you.
                <p className={twMerge('mt-1', privateKey ? '' : 'hidden')}>
                    <a
                        className="cursor-pointer font-mono hover:underline"
                        onClick={clickKey}
                        onKeyDown={(e) => e.key === 'Enter' && clickKey()}
                        tabIndex={0}
                    >
                        {privateKey}
                    </a>
                    <br />
                    <br />
                    <strong>Make sure to save it in a secure location</strong>.
                    <br />
                    (You'll need it to send messages on other devices/browsers)
                </p>
                <div className="m-1 *:mt-1">
                    <Button
                        onClick={genKey}
                        variant="secondary"
                        className="w-full"
                    >
                        {keyIcon} Click to generate a {privateKey && 'new '}key
                    </Button>
                    {privateKey && (
                        <>
                            <Button
                                onClick={saveKey}
                                variant="secondary"
                                className="w-full items-center"
                            >
                                <CheckIcon
                                    size={20}
                                    className="float-left mr-2 inline"
                                    aria-label="Finish"
                                />{' '}
                                Finish
                            </Button>
                            <em className="text-sm">
                                Please don't leave the page without pressing
                                "Finish"
                            </em>
                        </>
                    )}
                </div>
            </p>
        </div>
    );
};
