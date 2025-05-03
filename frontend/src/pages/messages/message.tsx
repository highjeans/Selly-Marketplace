import { Send } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useParams } from 'react-router';
import { DispatchWithoutAction, useEffect, useMemo, useState } from 'react';
import env from '@/lib/env';
import { QueryClient, UseQueryOptions, useQuery } from 'react-query';
import SingleMessage from './single-message';
import { Loading } from '@/components/common/Loading';
import { decrypt, encrypt } from '@/lib/util';

interface Message {
    id: string;
    sender: string;
    receiver: string;
    message: string;
    timestamp: number;
    modified: boolean;
    encrypted: boolean;
}

interface MessageViewProps {
    reloadVal: boolean;
    reload: DispatchWithoutAction;
    queryClient: QueryClient;
    name: string;
}

export default function MessageView({
    reloadVal,
    reload,
    queryClient,
    name,
}: MessageViewProps) {
    const { user, token, privateKey } = useAuth();
    const [newMessage, setNewMessage] = useState('');
    const { recepientId } = useParams();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [sending, setSending] = useState<boolean>(false);
    const [recepientKey, setRecepientKey] = useState<string | null>(null);

    const queryData: UseQueryOptions<Message[]> = useMemo(() => {
        return {
            queryKey: ['conversation' + user?.id + recepientId],
            queryFn: async () => {
                setErrorMsg(null);
                const keyRes = await fetch(
                    `${env.VITE_API_URL}/users/publicKey?id=${recepientId}`
                );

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

                const data = (await res.json()) as Message[];
                let retData: Message[] = data;
                if (keyRes.ok) {
                    retData = [];
                    const publicKey = await keyRes.text();
                    setRecepientKey(publicKey);
                    for (const message of data) {
                        if (message.encrypted) {
                            try {
                                message.message = await decrypt(
                                    privateKey!,
                                    publicKey,
                                    message.message
                                );
                            } catch (e) {
                                console.error(e);
                            }
                        }
                        retData.push(message);
                    }
                }
                return retData;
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
        return <Loading />;
    }

    if (error || !data) {
        return typeof error === 'string' ? error : 'An error occurred';
    }

    const sendMessage = async () => {
        setSending(true);
        let messageToSend = newMessage;
        let encrypted = recepientKey !== null;
        if (recepientKey) {
            try {
                messageToSend = await encrypt(
                    privateKey!,
                    recepientKey,
                    messageToSend
                );
            } catch (e) {
                console.error(e);
                encrypted = false;
            }
        }
        const res = await fetch(env.VITE_API_URL + `/messages/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
            },
            body: JSON.stringify({
                id: recepientId,
                message: messageToSend,
                encrypted,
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
            <div className="text-secondary-1 bg-primary-4 absolute top-0 right-0 left-0 z-20 rounded-t-xl border-b px-2 py-1 md:rounded-l-none">
                You're chatting with {name}
            </div>
            <div className="flex flex-col-reverse gap-2 overflow-x-hidden overflow-y-scroll px-4 pt-15">
                {data.map((message, index) => (
                    <SingleMessage
                        key={index}
                        message={message.message}
                        mine={message.sender == user?.email}
                        modified={message.modified}
                        id={message.id}
                        token={token!}
                        reload={reload}
                        // Below is required because of the type signature of the props
                        {...(message.encrypted
                            ? {
                                  encrypted: true,
                                  privateKey: privateKey!,
                                  publicKey: recepientKey!,
                              }
                            : {
                                  encrypted: false,
                                  privateKey: null,
                                  publicKey: null,
                              })}
                    />
                ))}
            </div>
            <div className="mt-4 flex w-full items-center justify-center gap-4 p-4 pr-6">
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
                    <Loading />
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
