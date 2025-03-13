import { Loader2, Send } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useParams } from 'react-router';
import { DispatchWithoutAction, useEffect, useState } from 'react';
import env from '@/lib/env';

interface Message {
    sender: string;
    receiver: string;
    message: string;
    timestamp: number;
    modified: boolean;
}

interface MessageViewProps {
    reloadVal: boolean;
    reload: DispatchWithoutAction;
}

export default function MessageView({ reloadVal, reload }: MessageViewProps) {
    const { user, token } = useAuth();
    const [newMessage, setNewMessage] = useState('');
    const { recepientId } = useParams();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [sending, setSending] = useState<boolean>(false);
    const [data, setData] = useState<Message[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            const res = await fetch(
                env.VITE_API_URL + `/messages/conversation?user=${recepientId}`,
                {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );
            if (!res.ok) {
                setError(`Received Error Code ${res.status}`);
            } else {
                setData(await res.json());
                setIsLoading(false);
            }
        })();
    }, [recepientId, token, reloadVal]);

    if (isLoading) {
        return (
            <div className="flex flex-grow items-center justify-center">
                <Loader2 size="32" className="text-primary-1 animate-spin" />
            </div>
        );
    }

    if (error || !data) {
        return typeof error === 'string' ? error : 'An error occurred';
    }

    const sendMessage = async () => {
        setSending(true);
        const res = await fetch(env.VITE_API_URL + `/messages/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
            },
            body: JSON.stringify({
                id: recepientId,
                message: newMessage,
            }),
        });
        if (!res.ok)
            setErrorMsg('Unable to send message, please try again later.');
        setSending(false);
        setNewMessage('');
        reload();
    };

    return (
        <>
            <div className="hide-scrollbar flex flex-col-reverse gap-2 overflow-x-hidden overflow-y-scroll">
                {data.map((message, index) => (
                    <div
                        key={index}
                        className={
                            'flex w-full ' +
                            (message.sender === user?.email
                                ? '*:bg-primary-2 *:text-primary-4 justify-end'
                                : '*:bg-secondary-5 *:text-secondary-1 justify-start')
                        }
                    >
                        <span className="max-w-80 rounded-md px-2 py-1">
                            {message.message + ' '}
                            {message.modified ? (
                                <span className="text-[0.5rem]">
                                    (modified)
                                </span>
                            ) : null}
                        </span>
                    </div>
                ))}
            </div>
            <div className="mt-4 flex w-full items-center justify-center gap-4 pr-2">
                <input
                    value={newMessage}
                    onChange={(e) => {
                        setNewMessage(e.target.value);
                    }}
                    className="text-secondary-1 h-10 w-full rounded-full border px-4"
                    disabled={sending}
                    onKeyDown={(e) => {
                        if (e.key == 'Enter') {
                            sendMessage();
                        }
                    }}
                />
                {sending ? (
                    <Loader2
                        size="32"
                        strokeWidth="1"
                        className="text-secondary-1 cursor-not-allowed"
                    />
                ) : (
                    <Send
                        size="32"
                        strokeWidth="1"
                        className="text-secondary-1 cursor-pointer"
                        onClick={sendMessage}
                    />
                )}
            </div>

            {errorMsg}
        </>
    );
}
