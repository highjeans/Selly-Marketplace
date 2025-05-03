import Button from '@/components/common/Button';
import { Loading } from '@/components/common/Loading';
import PageSelector from '@/components/common/PageSelector';
import NotificationCard from '@/components/Notification/NotificationCard';
import { useAuth } from '@/hooks/useAuth';
import { HttpError, Paged } from '@/lib/types/misc';
import { Notification } from '@/lib/types/Notification';
import { urlFromKey } from '@/lib/util';
import { useState } from 'react';
import toast, { Renderable } from 'react-hot-toast';
import { useQuery, useQueryClient } from 'react-query';

export default function () {
    const [page, setPage] = useState(0);
    const { token } = useAuth();
    const queryKey = ['notification', page.toString()];
    const qc = useQueryClient();
    const { isLoading, data, error } = useQuery<Paged<Notification>>({
        queryKey: queryKey,
        queryFn: async () => {
            const res = await fetch(urlFromKey(queryKey), {
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            });
            if (!res.ok) {
                throw new HttpError(res.statusText, res.status);
            }

            return res.json();
        },
        retry: false,
    });
    if (isLoading) {
        return (
            <div className="flex flex-grow items-center justify-center">
                <Loading />
            </div>
        );
    }

    if (error) {
        toast.error('Failed to retrieve notifications');
        return error instanceof HttpError ? (
            <>Error code: {error.code}</>
        ) : (
            <>an error occurred</>
        );
    }

    if (data!.numberOfElements < 1) {
        return (
            <div className="text-secondary-4 mx-auto mt-10 text-lg">
                <p>No notifications</p>
            </div>
        );
    }

    const notifs = data!.content.map((n, i) => {
        return (
            <NotificationCard
                n={n}
                key={i}
                className="odd:bg-primary-5 border-secondary-4 border-t-1 first:rounded-tl-xl first:rounded-tr-xl first:border-t-0 last:rounded-br-xl last:rounded-bl-xl"
            />
        );
    });
    const selector = data!.totalPages > 1 && (
        <PageSelector
            page={page}
            totalPages={data!.totalPages}
            setPage={setPage}
        />
    );

    const lambda = (
        route: string,
        method: 'POST' | 'DELETE' | 'GET' | 'PUT',
        loading_message: Renderable,
        success: Renderable,
        error: (something: HttpError) => Renderable
    ) => {
        return () => {
            const qkey = ['notification', route];
            const f = async () => {
                const res = await fetch(urlFromKey(qkey), {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                    method: method,
                });
                if (!res.ok) {
                    throw new HttpError(res.statusText, res.status);
                }

                qc.invalidateQueries({ queryKey: ['notification'] });
                return res.json();
            };

            toast.promise(f, {
                loading: loading_message,
                error: error,
                success: success,
            });
        };
    };

    return (
        <div className="mr-auto ml-auto w-full sm:w-1/2">
            {data!.numberOfElements >= 5 && (
                <div className="mb-2">{selector}</div>
            )}
            {data!.numberOfElements > 0 && (
                <div className="mb-2 flex w-full flex-row gap-2">
                    <Button
                        variant="secondary"
                        className="ml-auto px-5"
                        onClick={lambda(
                            'all',
                            'DELETE',
                            'Deleting all notifications...',
                            'Deleted all notifications!',
                            (error) => {
                                return (
                                    'Failed to delete notifications: ' +
                                    error.message
                                );
                            }
                        )}
                    >
                        Delete all
                    </Button>
                    <Button
                        className="px-5"
                        onClick={lambda(
                            'readall',
                            'POST',
                            'Reading all notifications...',
                            'Read!',
                            (error) => {
                                return (
                                    'Failed to read notifications: ' +
                                    error.message
                                );
                            }
                        )}
                    >
                        Read all
                    </Button>
                </div>
            )}
            <div>{notifs}</div>
            <div className="mt-2">{selector}</div>
        </div>
    );
}
