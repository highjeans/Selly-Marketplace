import { Loader2, Send } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useParams } from 'react-router';
import { DispatchWithoutAction, useEffect, useMemo, useState } from 'react';
import env from '@/lib/env';
import { QueryClient, UseQueryOptions, useQuery } from 'react-query';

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
    queryClient: QueryClient;
}

export default function MessageView({
    reloadVal,
    reload,
    queryClient,
}: MessageViewProps) {
    const { user, token } = useAuth();
    const [newMessage, setNewMessage] = useState('');
    const { recepientId } = useParams();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [sending, setSending] = useState<boolean>(false);

    const queryData: UseQueryOptions<Message[]> = useMemo(() => {
        return {
            queryKey: ['conversation' + user?.id + recepientId],
            queryFn: async () => {
                const res = await fetch(
                    env.VITE_API_URL +
                        `/messages/conversation?user=${recepientId}`,
                    {
                        headers: {
                            Authorization: 'Bearer ' + token,
                        },
                    }
                );
                if (!res.ok)
                    throw new Error(`Received Error Code ${res.status}`);
                return res.json();
            },
            refetchInterval: 2000,
        };
    }, [token, recepientId]);

    const { isLoading, data, error } = useQuery<Message[]>(queryData);

    useEffect(() => {
        (async () => {
            await queryClient.fetchQuery(queryData);
        })().catch((e) => console.log(e));
    }, [reloadVal, queryData]);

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
                            'flex w-full text-wrap break-words ' +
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
