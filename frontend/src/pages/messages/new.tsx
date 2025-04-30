import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { encrypt } from '@/lib/util';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';

const ZMessageVM = z.object({
    email: z.string().email('Invalid Email.'),
    message: z.string().min(1, 'A message must be provided.'),
});

type MessageVM = z.infer<typeof ZMessageVM>;

export default function NewMessage() {
    const { token, privateKey } = useAuth();
    const navigator = useNavigate();

    const { register, handleSubmit, clearErrors, formState } =
        useForm<MessageVM>({
            resolver: zodResolver(ZMessageVM),
            mode: 'onChange',
            reValidateMode: 'onChange',
        });

    const submit: SubmitHandler<MessageVM> = async (data) => {
        const keyRes = await fetch(
            `${env.VITE_API_URL}/users/publicKeyByEmail?email=${data.email}`
        );
        let encrypted = false;
        if (keyRes.ok) {
            const publicKey = await keyRes.text();
            try {
                data.message = await encrypt(
                    privateKey!,
                    publicKey,
                    data.message
                );
                encrypted = true;
            } catch (e) {
                console.error(e);
            }
        }
        const res = await fetch(env.VITE_API_URL + '/messages/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
            },
            body: JSON.stringify({
                ...data,
                encrypted,
            }),
        });

        if (!res.ok) {
            return alert('An error occurred');
        }

        navigator(`/messages/${await res.text()}`);
    };

    return (
        <div className="flex h-full w-full flex-col items-center justify-between px-18 py-13">
            <span className="text-secondary-1 text-center text-xl">
                Enter the email of the person you want to message along with
                your message
            </span>
            <form
                onSubmit={handleSubmit(submit)}
                onChange={() => clearErrors('root')}
                className="flex h-full w-3xs flex-col justify-end gap-2"
            >
                <Input
                    className="text-secondary-1 rounded-md border px-2 py-1 focus:outline-none"
                    placeholder="Email"
                    {...register('email')}
                />
                {formState.errors.email && (
                    <p>{formState.errors.email.message}</p>
                )}
                <Input
                    className="text-secondary-1 rounded-md border px-2 py-1 focus:outline-none"
                    placeholder="Message"
                    {...register('message')}
                />
                {formState.errors.message && (
                    <p>{formState.errors.message.message}</p>
                )}
                <Button
                    className="w-full"
                    disabled={formState.isLoading || !formState.isValid}
                >
                    Send
                </Button>
            </form>
        </div>
    );
}
