import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { SyntheticEvent, useState } from 'react';
import { useNavigate } from 'react-router';

export default function NewMessage() {
    const { token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigator = useNavigate();
    const submit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const target = e.target as typeof e.target & {
            email: { value: string };
            message: { value: string };
        };

        const email = target.email.value;
        const message = target.message.value;

        const res = await fetch(env.VITE_API_URL + '/messages/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
            },
            body: JSON.stringify({
                email,
                message,
            }),
        });

        if (!res.ok) {
            setError('Unable to send message, please try again later.');
        } else {
            navigator(`/messages/${await res.text()}`);
        }

        setLoading(false);
    };

    return (
        <div className="flex h-full w-full flex-col items-center justify-between px-18 py-13">
            <span className="text-secondary-1 text-center text-xl">
                Enter the email of the person you want to message along with
                your message
            </span>
            <form
                onSubmit={submit}
                className="flex h-full w-3xs flex-col justify-end gap-2"
            >
                <input
                    name="email"
                    type="text"
                    className="text-secondary-1 rounded-md border px-2 py-1 focus:outline-none"
                    placeholder="Email"
                />
                <input
                    name="message"
                    type="text"
                    className="text-secondary-1 rounded-md border px-2 py-1 focus:outline-none"
                    placeholder="Message"
                />
                <Button className="w-full" disabled={loading}>
                    Send
                </Button>
            </form>
            {error}
        </div>
    );
}
