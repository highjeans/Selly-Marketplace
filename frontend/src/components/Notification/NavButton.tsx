import { useAuth } from '@/hooks/useAuth';
import { HttpError, Paged } from '@/lib/types/misc';
import { urlFromKey } from '@/lib/util';
import { BellIcon } from 'lucide-react';
import { useQuery } from 'react-query';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Loading } from '../common/Loading';
import NotificationCard from './NotificationCard';
import { Notification } from '@/lib/types/Notification';
import { useNavigate } from 'react-router';

const amount = 10;
export default function NavButton() {
    const navigate = useNavigate();
    const qkey = ['notification', 'count'];
    const { token } = useAuth();
    const { data } = useQuery<number>({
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

    const count = data != undefined ? data : -1;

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

    return (
        <div className="relative cursor-pointer">
            <Popover className="relative">
                <PopoverButton>
                    <BellIcon
                        size={28}
                        strokeWidth={2}
                        // mt is to center it vertically
                        className="text-secondary-2 overflow-show hc-thinbutton mt-2 cursor-pointer"
                        aria-label="notifications"
                    />
                </PopoverButton>
                <PopoverPanel
                    anchor="bottom"
                    className="bg-secondary-5 mt-1 flex h-100 w-75 flex-col rounded-xl p-2 drop-shadow-xl"
                >
                    {({ close }) => {
                        if (nIsLoading) {
                            return <Loading />;
                        } else if (nError) {
                            return (
                                <p className="text-secondary-1">
                                    An error occured, please check your
                                    connection to the server.
                                </p>
                            );
                        } else if (nData!.content.length > 0) {
                            const cards = nData!.content.map((n, i) => {
                                return (
                                    <NotificationCard
                                        n={n}
                                        key={i}
                                        closeHook={close}
                                    />
                                );
                            });
                            return (
                                <>
                                    <div className="flex flex-row px-2">
                                        <p className="text-secondary-1">
                                            Notifications
                                        </p>
                                        <button
                                            className="hover:text-primary-2 text-secondary-1 ml-auto cursor-pointer hover:underline"
                                            onClick={() => {
                                                close();
                                                navigate('/notifications');
                                            }}
                                        >
                                            See all
                                        </button>
                                    </div>
                                    {cards}
                                </>
                            );
                        } else {
                            return (
                                <p className="text-secondary-4 text-center italic">
                                    No notifications...
                                </p>
                            );
                        }
                    }}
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
