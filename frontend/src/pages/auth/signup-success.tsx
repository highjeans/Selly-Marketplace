import env from '@/lib/env';
import { Construction } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';

function SignUpSuccess() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    return (
        <div className="flex flex-grow items-center justify-center">
            <div className="my-8 flex w-full max-w-sm flex-col">
                <h1 className="text-secondary-2 text-3xl font-bold">
                    One more step..
                </h1>
                <p className="text-secondary-1">
                    You have successfully signed up. Please check your email to
                    activate your account.
                </p>
                <p className="text-secondary-4 mt-4 italic">
                    You can close this tab now.
                </p>
                {token && (
                    <div className="mt-8 flex flex-col rounded-md border-2 border-dashed border-[#f99] bg-[#fcc] p-4">
                        <div className="mb-2 flex flex-row items-center gap-2">
                            <Construction
                                size={20}
                                className="text-secondary-2"
                            />
                            <h2 className="text-secondary-2 font-bold">
                                Temporary activation link
                            </h2>
                        </div>
                        <p className="text-secondary-1 text-sm">
                            As the email service is not implemented, you can use
                            the following link to activate your account. Imagine
                            you only received this link in your email!
                        </p>
                        <Link
                            to={`/signup/activate?token=${token}`}
                            className="text-secondary-2 hover:text-secondary-1 mt-4 text-sm hover:underline"
                        >
                            {env.VITE_PUBLIC_URL}/signup/activate?token={token}
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

export default SignUpSuccess;
