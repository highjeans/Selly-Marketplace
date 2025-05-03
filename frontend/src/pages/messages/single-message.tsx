import env from '@/lib/env';
import { encrypt } from '@/lib/util';
import { useReducer } from 'react';
import toast from 'react-hot-toast';

interface SingleMessageProps {
    message: string;
    mine: boolean;
    modified: boolean;
    key: number;
    id: string;
    token: string;
    reload: () => void;
}

type EncryptedMessage =
    | { encrypted: false; publicKey: null; privateKey: null }
    | { encrypted: true; publicKey: string; privateKey: CryptoKey };

export default function SingleMessage({
    message,
    mine,
    modified,
    id,
    token,
    reload,
    encrypted,
    publicKey,
    privateKey,
}: SingleMessageProps & EncryptedMessage) {
    const [opened, toggleOpened] = useReducer((x) => !x, false);
    return (
        <div
            className={
                'group flex text-wrap break-words ' +
                (mine
                    ? '*:bg-primary-2 *:text-primary-4 justify-end'
                    : '*:bg-secondary-5 *:text-secondary-1 justify-start')
            }
            onContextMenu={(e) => {
                if (!mine) return;
                e.preventDefault();
                toggleOpened();
            }}
        >
            <span className="relative max-w-80 rounded-md px-2 py-1">
                {message + ' '}
                {modified ? (
                    <span className="text-[0.5rem]">(modified)</span>
                ) : null}
                {opened && (
                    <div className="bg-primary-2 border-y-secondary-1 absolute top-0 -left-35 z-10 flex flex-col rounded-md border group-first:-top-15 group-nth-2:-top-5">
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(message);
                                toggleOpened();
                                toast.success('Copied message to clipboard 🎉');
                            }}
                            className="cursor-pointer rounded-t-md px-2 py-0.5 hover:bg-[rgba(0,0,0,0.3)]"
                        >
                            Copy Message
                        </button>
                        <button
                            onClick={async () => {
                                let newMessage = prompt(
                                    'Enter the new message:'
                                );
                                toggleOpened();
                                if (newMessage) {
                                    let isEncrypted = encrypted;
                                    if (encrypted) {
                                        try {
                                            newMessage = await encrypt(
                                                privateKey,
                                                publicKey,
                                                newMessage
                                            );
                                        } catch (e) {
                                            console.error(e);
                                            isEncrypted = false;
                                        }
                                    }
                                    const res = await fetch(
                                        env.VITE_API_URL + '/messages/' + id,
                                        {
                                            method: 'PUT',
                                            headers: {
                                                'Content-Type':
                                                    'application/json',
                                                Authorization:
                                                    'Bearer ' + token,
                                            },
                                            body: JSON.stringify({
                                                message: newMessage,
                                                isEncrypted,
                                            }),
                                        }
                                    );
                                    if (res.status !== 204) {
                                        alert('Could not update message.');
                                    } else {
                                        alert('Successfully updated message.');
                                        reload();
                                    }
                                }
                            }}
                            className="border-y-secondary-1 cursor-pointer border-y px-2 py-0.5 hover:bg-[rgba(0,0,0,0.3)]"
                        >
                            Edit Message
                        </button>
                        <button
                            onClick={async () => {
                                toggleOpened();
                                if (
                                    confirm(
                                        'Are you sure you want to delete this message?'
                                    )
                                ) {
                                    const res = await fetch(
                                        env.VITE_API_URL + '/messages/' + id,
                                        {
                                            method: 'DELETE',
                                            headers: {
                                                Authorization:
                                                    'Bearer ' + token,
                                            },
                                        }
                                    );
                                    if (res.status !== 204) {
                                        alert('Could not delete your message.');
                                    } else {
                                        alert(
                                            'Successfully deleted your message.'
                                        );
                                        reload();
                                    }
                                }
                            }}
                            className="cursor-pointer rounded-b-md px-2 py-0.5 hover:bg-[rgba(0,0,0,0.3)]"
                        >
                            Delete Message
                        </button>
                    </div>
                )}
            </span>
        </div>
    );
}
