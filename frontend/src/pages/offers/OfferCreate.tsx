import NewOfferDialogue from '@/components/offers/NewOfferDialogue';
import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import { useParams } from 'react-router';
import env from '@/lib/env';
import { useQuery } from 'react-query';
import { HttpError } from '@/lib/types/misc';
import { PublicListing } from '@/lib/types/Listing';
import { Loading } from '@/components/common/Loading';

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
        return <Loading />;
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
