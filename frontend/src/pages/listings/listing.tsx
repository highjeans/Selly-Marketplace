import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { Loader2 } from 'lucide-react';
import { useQuery } from 'react-query';
import { useParams } from 'react-router';

type PublicListing = {
    publicId: string;
    title: string;
    description: string;
    askingPrice: number;
    specifics: {
        name: string;
        value: string;
    }[];
    authorId: string;
    authorName: string;
};

class HttpError extends Error {
    code: number;
    constructor(message: string, code: number) {
        super(message);
        this.code = code;
    }
}

function Listing() {
    const params = useParams();
    const listingId = params.listingId;

    const { token } = useAuth();

    const { isLoading, data, error } = useQuery<PublicListing>({
        queryKey: ['listings', listingId],
        queryFn: async () => {
            const res = await fetch(
                env.VITE_API_URL + '/listings/' + listingId,
                {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );

            if (!res.ok) throw new HttpError(res.statusText, res.status);
            return res.json();
        },
        retry: false,
    });

    if (isLoading) {
        return (
            <div className="flex flex-grow items-center justify-center">
                <Loader2 size="32" className="text-primary-1 animate-spin" />
            </div>
        );
    }

    if (error) {
        return error instanceof HttpError ? (
            <>{error.code}</>
        ) : (
            <>an error occurred</>
        );
    }

    return (
        <div className="flex flex-row flex-wrap gap-8">
            <div className="aspect-square min-w-[400px] flex-grow basis-0 bg-[#555]"></div>
            <div className="flex w-full flex-grow basis-30 flex-col gap-2">
                <h1 className="text-secondary-1 text-xl font-bold">
                    {data!.title}
                </h1>
                <div className="h-px bg-[#00000011]" />
                <div className="flex flex-row items-center gap-2">
                    <div className="h-10 w-10 rounded-full bg-[#ff0000]" />
                    <div className="flex flex-col">
                        <span className="text-secondary-1 text-sm font-semibold">
                            {data!.authorName}
                        </span>
                        <span className="text-secondary-2 text-xs">
                            99% positive feedback
                        </span>
                    </div>
                </div>
                <div className="flex flex-col">
                    <h2 className="text-secondary-3">Asking price</h2>
                    <span className="text-secondary-1 text-4xl font-bold">
                        £{data!.askingPrice}
                    </span>
                </div>
                <div className="flex flex-col">
                    <h2 className="text-secondary-3">Description</h2>
                    <p className="text-secondary-1">{data!.description}</p>
                </div>
                <div className="flex flex-col">
                    <h2 className="text-secondary-3">Specifics</h2>
                    <div className="flex flex-col gap-2">
                        {data!.specifics.map((specific) => (
                            <div className="flex flex-row justify-between">
                                <span className="text-secondary-1">
                                    {specific.name}
                                </span>
                                <span className="text-secondary-2">
                                    {specific.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Listing;
