import { Loading } from '@/components/common/Loading';
import PageSelector from '@/components/common/PageSelector';
import NotificationCard from '@/components/Notification/NotificationCard';
import { useAuth } from '@/hooks/useAuth';
import { HttpError, Paged } from '@/lib/types/misc';
import { Notification } from '@/lib/types/Notification';
import { urlFromKey } from '@/lib/util';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';

export default function () {
    const [page, setPage] = useState(0);
    const { token } = useAuth();
    const queryKey = ['notification', page.toString()];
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

    return (
        <div className="mr-auto ml-auto w-full sm:w-1/2">
            {data!.numberOfElements >= 5 && selector}
            {notifs}
            {selector}
        </div>
    );
}
