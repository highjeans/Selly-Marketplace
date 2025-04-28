import { useAuth } from '@/hooks/useAuth';
import { HttpError, Paged } from '@/lib/types/misc';
import { urlFromKey } from '@/lib/util';
import { BellIcon } from 'lucide-react';
import { useQuery } from 'react-query';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Loading } from '../common/Loading';
import NotificationCard from './NotificationCard';
import { Notification } from '@/lib/types/Notification';
import { Link } from 'react-router';

const amount = 10;
export default function NavButton() {
    const qkey = ['notification', 'count'];
    const { token } = useAuth();
    const { isLoading, data, error } = useQuery<number>({
        queryKey: qkey,
        queryFn: async () => {
            const res = await fetch(urlFromKey(qkey), {
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            });
            if (!res.ok) throw new HttpError(res.statusText, res.status);
            return res.json();
        },
        retry: false,
    });

    const count = isLoading || error ? -1 : data!;

    const qkey2 = ['notification', 'first', amount.toString()];
    const {
        isLoading: nIsLoading,
        data: nData,
        error: nError,
    } = useQuery<Paged<Notification>>({
        queryKey: qkey2,
        queryFn: async () => {
            const res = await fetch(urlFromKey(qkey2), {
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            });
            if (!res.ok) throw new HttpError(res.statusText, res.status);
            return res.json();
        },
        retry: false,
    });

    let content;
    if (nIsLoading) {
        content = <Loading />;
    } else if (nError) {
        content = (
            <p className="text-secondary-1">
                An error occured, please check your connection to the server
            </p>
        );
    } else if (nData!.content.length > 0) {
        const cards = nData!.content.map((n, i) => {
            return <NotificationCard n={n} key={i} />;
        });
        content = (
            <>
                <div className="flex flex-row px-2">
                    <p className="text-secondary-1">Notifications</p>
                    <Link
                        to={'/notifications'}
                        className="hover:text-primary-2 text-secondary-1 ml-auto hover:underline"
                    >
                        See all
                    </Link>
                </div>
                {cards}
            </>
        );
    } else {
        content = (
            <p className="text-secondary-4 text-center italic">
                No notifications...
            </p>
        );
    }

    return (
        <div className="relative cursor-pointer">
            <Popover className="relative">
                <PopoverButton>
                    <BellIcon
                        size={28}
                        strokeWidth={2}
                        // mt is to center it vertically
                        className="text-secondary-2 overflow-show mt-2 cursor-pointer"
                        aria-label="notifications"
                    />
                </PopoverButton>
                <PopoverPanel
                    anchor="bottom"
                    className="bg-secondary-5 mt-1 flex w-75 flex-col rounded-xl p-2 drop-shadow-xl"
                >
                    {content}
                </PopoverPanel>
            </Popover>
            {count != 0 && (
                <div className="bg-red-1 text-light-gray-1 absolute -top-[4px] -right-[6px] mt-1 flex h-4 w-4 items-center justify-center rounded-full text-sm">
                    {count}
                </div>
            )}
        </div>
    );
}
