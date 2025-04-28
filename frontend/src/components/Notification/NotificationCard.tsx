import { Notification } from '@/lib/types/Notification';
import { clsx } from 'clsx';
import Button from '../common/Button';
import { useNavigate } from 'react-router';
import { EyeIcon, EyeOffIcon, XIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import env from '@/lib/env';
import { useQueryClient } from 'react-query';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

const size = 18;

export default function NotificationCard({
    n,
    className = '',
    closeHook: closeFn = () => {},
}: {
    n: Notification;
    className?: string;
    closeHook?: () => void;
}) {
    // TODO: set up reading
    const navigate = useNavigate();
    const qc = useQueryClient();
    const { token } = useAuth();
    const toggle_read = async () => {
        let res;
        if (!n.read) {
            res = await fetch(env.VITE_API_URL + '/notification/read/' + n.id, {
                method: 'POST',
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            });
        } else {
            res = await fetch(
                env.VITE_API_URL + '/notification/unread/' + n.id,
                {
                    method: 'POST',
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );
        }
        if (res.ok) {
            qc.invalidateQueries({ queryKey: ['notification'] });
        }
    };

    const read = async () => {
        // only toggle read if the
        if (!n.read) {
            toggle_read();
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
        <div className={twMerge('p-2', className)} onClick={read}>
            <div className="flex flex-row items-center gap-2">
                <h2
                    className={clsx(
                        'text-secondary-1',
                        n.read ? 'font-medium' : 'font-bold'
                    )}
                >
                    {n.title}
                </h2>
                <div
                    className="text-secondary-1 ml-auto cursor-pointer"
                    onClick={toggle_read}
                >
                    {n.read ? (
                        <EyeOffIcon size={size} />
                    ) : (
                        <EyeIcon size={size} />
                    )}
                </div>
                <XIcon
                    className="text-secondary-1 cursor-pointer"
                    size={size}
                    onClick={del}
                />
            </div>
            <p className="text-secondary-1">{n.body}</p>
            {n.button && (
                <Button
                    className="mt-2"
                    onClick={() => {
                        read();
                        closeFn();
                        navigate(n.button!.toUrl);
                    }}
                >
                    {n.button.label}
                </Button>
            )}
        </div>
    );
}
