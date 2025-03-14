import MessageView from '@/pages/messages/message';
import { useAuth } from '../hooks/useAuth';
import env from '../lib/env';
import { Circle, CirclePlus, Loader2 } from 'lucide-react';
import { useEffect, useState, useReducer, useMemo } from 'react';
import { useQuery, useQueryClient, UseQueryOptions } from 'react-query';
import { Link, Outlet, useNavigate, useParams } from 'react-router';

interface Message {
    id: string;
    sender: {
        id: string;
        fullName: string;
        email: string;
    };
    receiver: {
        id: string;
        fullName: string;
        email: string;
    };
    message: string;
    timestamp: number;
    read: boolean;
    modified: boolean;
}

export default function MessagesLayout() {
    const navigator = useNavigate();
    const { token, user } = useAuth();
    const { recepientId } = useParams();
    const [newUsersName, setNewUsersName] = useState<string | null>(null);
    const [recipientError, setRecipientError] = useState<string | null>(null);
    const [reloadVal, reload] = useReducer((x) => !x, false);
    const queryClient = useQueryClient();
    const queryData: UseQueryOptions<Message[]> = useMemo(() => {
        return {
            queryKey: ['latestMessages' + user?.email],
            queryFn: async () => {
                const res = await fetch(env.VITE_API_URL + '/messages/latest', {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                });
                if (!res.ok)
                    throw new Error(`Received Error Code ${res.status}`);
                return res.json();
            },
            refetchInterval: 2000,
        };
    }, [user, token]);

    const { isLoading, data, error } = useQuery<Message[]>(queryData);

    useEffect(() => {
        (async () => {
            await queryClient.fetchQuery(queryData);
        })().catch((e) => console.error(e));
    }, [reloadVal, queryClient, queryData]);

    useEffect(() => {
        (async () => {
            if (!recepientId) return;
            const res = await fetch(
                env.VITE_API_URL + `/users/usersFullName?id=${recepientId}`
            );
            if (!res.ok) setRecipientError('Could not get users full name.');
            setNewUsersName(await res.text());
        })();
    }, [setNewUsersName, recepientId]);

    if (recipientError) {
        return recipientError;
    }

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

    return (
        <div className="border-secondary-1 **:border-secondary-1 flex h-full max-h-108 w-full gap-2 rounded-xl border p-4">
            <div className="divide-secondary-1 flex w-120 flex-col justify-start rounded-md border">
                {recepientId === undefined ||
                data
                    .map((message) => message.sender.id)
                    .includes(recepientId) ||
                data
                    .map((message) => message.receiver.id)
                    .includes(recepientId) ? null : (
                    <div className="text-secondary-1 w-full cursor-pointer border-b bg-[rgba(0,0,0,0.15)] p-2 text-center">
                        <span className="text-secondary-1 text-xl">
                            New DM With:
                        </span>
                        <br />
                        {newUsersName}
                    </div>
                )}
                {data.map((message) => (
                    <div
                        key={message.id}
                        onClick={() =>
                            navigator(
                                `/messages/${message.sender.email === user?.email ? message.receiver.id : message.sender.id}`
                            )
                        }
                        className={
                            'w-full cursor-pointer border-b p-2 ' +
                            (recepientId === message.sender.id ||
                            recepientId === message.receiver.id
                                ? 'bg-[rgba(0,0,0,0.15)]'
                                : 'hover:bg-[rgba(0,0,0,0.2)]')
                        }
                    >
                        <div className="flex justify-between gap-3">
                            <div className="flex flex-col">
                                <span className="text-secondary-1 line-clamp-1 text-xl text-wrap">
                                    {message.sender.email === user?.email
                                        ? message.receiver.fullName
                                        : message.sender.fullName}
                                </span>
                                <span className="text-secondary-1 line-clamp-1 max-w-40 text-wrap">
                                    {message.message}
                                </span>
                            </div>
                            <div className="flex flex-col items-end justify-between py-1">
                                <span className="text-secondary-1">
                                    {new Date(
                                        message.timestamp
                                    ).toLocaleTimeString('en-US')}
                                </span>
                                {user?.id === message.receiver.id &&
                                !message.read &&
                                !(
                                    message.sender.id === recepientId ||
                                    message.receiver.id === recepientId
                                ) ? (
                                    <Circle
                                        size="16"
                                        className="text-red-1 bg-red-1 mr-4 rounded-full"
                                    />
                                ) : null}
                            </div>
                        </div>
                    </div>
                ))}
                <Link
                    to="/messages/new"
                    className="m-2 flex h-16 w-[calc(100%-1rem)] cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-[rgba(0,0,0,0.2)] active:bg-[rgba(0,0,0,0.4)]"
                >
                    <CirclePlus className="text-secondary-1" />
                </Link>
            </div>
            <div className="flex h-full w-full flex-col justify-end gap-2 rounded-md border p-4">
                {recepientId ? (
                    <MessageView
                        reloadVal={reloadVal}
                        reload={reload}
                        queryClient={queryClient}
                    />
                ) : (
                    <Outlet />
                )}
            </div>
        </div>
    );
}
