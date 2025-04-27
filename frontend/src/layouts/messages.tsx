import MessageView from '@/pages/messages/message';
import { useAuth } from '../hooks/useAuth';
import env from '../lib/env';
import { ChevronLeft, Circle, CirclePlus } from 'lucide-react';
import { useEffect, useState, useReducer, useMemo } from 'react';
import { useQuery, useQueryClient, UseQueryOptions } from 'react-query';
import { Link, Outlet, useLocation, useParams } from 'react-router';
import { Loading } from '@/components/common/Loading';
import { decrypt } from '@/lib/util';

interface Message {
    id: string;
    sender: {
        id: string;
        fullName: string;
        email: string;
        publicKey: string;
    };
    receiver: {
        id: string;
        fullName: string;
        email: string;
        publicKey: string;
    };
    message: string;
    timestamp: number;
    read: boolean;
    modified: boolean;
    encrypted: boolean;
}

export default function MessagesLayout() {
    const { token, user, privateKey } = useAuth();
    const { recepientId } = useParams();
    const location = useLocation();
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
                const data = (await res.json()) as Message[];
                const retData: Message[] = [];
                for (const message of data) {
                    const newMessage = message;
                    if (message.encrypted) {
                        try {
                            if (
                                message.sender.id === user!.id &&
                                message.receiver.publicKey !== ''
                            ) {
                                newMessage.message = await decrypt(
                                    privateKey!,
                                    message.receiver.publicKey,
                                    message.message
                                );
                            } else if (
                                message.receiver.id === user!.id &&
                                message.sender.publicKey !== ''
                            ) {
                                newMessage.message = await decrypt(
                                    privateKey!,
                                    message.sender.publicKey,
                                    message.message
                                );
                            }
                        } catch (e) {
                            console.error(e);
                        }
                    }
                    retData.push(newMessage);
                }
                return retData;
            },
            refetchInterval: 2000,
        };
    }, [user, token, privateKey]);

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
        return <Loading />;
    }

    if (error || !data) {
        return typeof error === 'string' ? error : 'An error occurred';
    }

    return (
        <>
            {recepientId && (
                <Link
                    className="text-secondary-1 group mb-2 flex w-max items-center gap-0 rounded-md p-2 hover:gap-2 hover:bg-[rgba(0,0,0,0.2)] hover:pl-1 md:hidden"
                    to="/messages"
                >
                    <ChevronLeft size="28" />
                    <span className="pr-2 font-medium group-hover:pr-1">
                        Back
                    </span>
                </Link>
            )}
            <div className="border-secondary-1 **:border-secondary-1 divide-secondary-1 flex h-full max-h-[50vh] min-h-108 w-full rounded-xl">
                <div
                    className={`divide-secondary-1 w-full flex-col justify-start overflow-y-scroll rounded-xl border md:w-120 md:rounded-r-none ${recepientId || location.pathname.endsWith('new') ? 'hidden md:flex' : 'flex'}`}
                >
                    {recepientId === undefined ||
                    data
                        .map((message) => message.sender.id)
                        .includes(recepientId) ||
                    data
                        .map((message) => message.receiver.id)
                        .includes(recepientId) ? null : (
                        <div className="text-secondary-1 w-full cursor-pointer border-b bg-[rgba(0,0,0,0.15)] p-2 text-center first:rounded-t-xl first:md:rounded-tr-none">
                            <span className="text-secondary-1 text-xl">
                                New DM With:
                            </span>
                            <br />
                            {newUsersName}
                        </div>
                    )}
                    {data.map((message) => (
                        <Link
                            key={message.id}
                            to={`/messages/${message.sender.email === user?.email ? message.receiver.id : message.sender.id}`}
                            className={
                                'w-full border-b p-2 first:rounded-t-xl first:md:rounded-tr-none ' +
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
                        </Link>
                    ))}
                    <Link
                        aria-label="New Message"
                        to="/messages/new"
                        className="m-2 flex h-16 w-[calc(100%-1rem)] cursor-pointer items-center justify-center rounded-md py-4 transition-colors hover:bg-[rgba(0,0,0,0.2)] active:bg-[rgba(0,0,0,0.4)]"
                    >
                        <CirclePlus className="text-secondary-1" />
                    </Link>
                </div>
                <div
                    className={`relative h-full w-full flex-col justify-end rounded-xl border md:rounded-l-none md:border-l-0 ${recepientId || location.pathname.endsWith('new') ? 'flex' : 'hidden md:flex'}`}
                >
                    {recepientId ? (
                        <MessageView
                            reloadVal={reloadVal}
                            reload={reload}
                            queryClient={queryClient}
                            name={newUsersName!}
                        />
                    ) : (
                        <Outlet />
                    )}
                </div>
            </div>
        </>
    );
}
