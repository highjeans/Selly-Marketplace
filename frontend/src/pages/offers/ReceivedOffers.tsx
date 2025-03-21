import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import env from '@/lib/env';
import { useQuery } from 'react-query';
import { HttpError } from '@/lib/types/misc';
import MiniListing from '@/components/common/MiniListing';
import { OfferCardDTO } from '@/lib/types/OfferDTO';
import { Loading } from '@/components/common/Loading';

const ReceivedOffers: React.FC = () => {
    const { token } = useAuth();
    const { isLoading, data, error } = useQuery<OfferCardDTO[]>({
        queryKey: ['offer', 'recieved'],
        queryFn: async () => {
            const res = await fetch(env.VITE_API_URL + '/offer/received', {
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
                <Loading />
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
        <>
            <div className="flex flex-col gap-3">
                {data!.length > 0 ? (
                    data!.map((offerDTO, i) => {
                        return (
                            <MiniListing
                                type="offer"
                                offer={offerDTO}
                                key={i}
                            />
                        );
                    })
                ) : (
                    <p>No received offers</p>
                )}
            </div>
        </>
    );
};

export default ReceivedOffers;
