import { useAuth } from '@/hooks/useAuth';
import { HttpError } from '@/lib/types/misc';
import { urlFromKey } from '@/lib/util';
import { BellIcon } from 'lucide-react';
import { useState } from 'react';
import { useQuery } from 'react-query';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';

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

    const [isOpen, setOpen] = useState(false);

    return (
        <div className="relative cursor-pointer" onClick={() => setOpen(true)}>
            <BellIcon
                size={28}
                strokeWidth={2}
                className="text-secondary-2 overflow-show relative cursor-pointer"
                aria-label="notifications"
            ></BellIcon>

            {count != 0 && (
                <div className="bg-red-1 text-light-gray-1 absolute -top-[4px] -right-[6px] flex h-4 w-4 items-center justify-center rounded-full text-sm">
                    {count}
                </div>
            )}
        </div>
    );
}
