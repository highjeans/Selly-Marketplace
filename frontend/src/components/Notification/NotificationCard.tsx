import { Notification } from '@/lib/types/Notification';
import Button from '../common/Button';
import { Link } from 'react-router';
import { XIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import env from '@/lib/env';
import { useQueryClient } from 'react-query';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

export default function NotificationCard({
    n,
    className = '',
}: {
    n: Notification;
    className?: string;
}) {
    // TODO: set up reading
    const qc = useQueryClient();
    const { token } = useAuth();
    const read = async () => {
        if (!n.read) {
            const res = await fetch(
                env.VITE_API_URL + '/notification/read/' + n.id,
                {
                    method: 'POST',
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );
            if (res.ok) {
                qc.invalidateQueries({ queryKey: ['notification'] });
            }
        }
    };
    const del = async () => {
        const res = await fetch(env.VITE_API_URL + '/notification/' + n.id, {
            method: 'DELETE',
            headers: {
                Authorization: 'Bearer ' + token,
            },
        });
        if (res.ok) {
            qc.invalidateQueries({ queryKey: ['notification'] });
        } else {
            toast.error(`Failed to delete notification ${n.id}`);
        }
    };
    return (
        <div
            className={twMerge('p-2', className)}
            onMouseOver={read}
            onClick={read}
        >
            <div className="flex flex-row">
                <h2 className="text-secondary-1 font-bold">{n.title}</h2>
                {!n.read && (
                    <div className="bg-red-1 ml-1 h-2 w-2 rounded-full" />
                )}
                <XIcon
                    className="text-secondary-1 ml-auto cursor-pointer"
                    onClick={del}
                />
            </div>
            <p className="text-secondary-1">{n.body}</p>
            {n.button && (
                <Link to={n.button.toUrl}>
                    <Button className="mt-2">{n.button.label}</Button>
                </Link>
            )}
        </div>
    );
}
