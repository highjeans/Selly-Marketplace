import NewOfferDialogue from '@/components/offers/NewOfferDialogue';
import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import { useParams } from 'react-router';
import { z } from 'zod';
import env from '@/lib/env';
import { useQuery } from 'react-query';
import { ZPublicListing } from '../listings/listing';
import { Loader2 } from 'lucide-react';

// a lot of the code here is from fred
type PublicListing = z.infer<typeof ZPublicListing>;

class HttpError extends Error {
    code: number;
    constructor(message: string, code: number) {
        super(message);
        this.code = code;
    }
}

const OfferCreate: React.FC = () => {
    const { token } = useAuth();
    const params = useParams();
    const id = params.id;
    const { isLoading, data, error } = useQuery<PublicListing>({
        queryKey: ['listings', id],
        queryFn: async () => {
            const res = await fetch(env.VITE_API_URL + '/listings/' + id, {
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            });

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
        <NewOfferDialogue
            listingID={id!}
            listingName={data!.title}
            askingPrice={data!.askingPrice}
        />
    );
};
export default OfferCreate;
