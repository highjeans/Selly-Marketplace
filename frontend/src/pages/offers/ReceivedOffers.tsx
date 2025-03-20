import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import env from '@/lib/env';
import { useQuery } from 'react-query';
import { ZOfferDTO } from '@/types/OfferDTO';
import { HttpError } from '../listings/listing';
import { Loader2 } from 'lucide-react';
import { z } from 'zod';
import OfferCard from '@/components/offers/OfferCard';

const ZOfferDTOList = z.array(ZOfferDTO);
type OfferDTOList = z.infer<typeof ZOfferDTOList>;

const ReceivedOffers: React.FC = () => {
    const { token } = useAuth();
    const { isLoading, data, error } = useQuery<OfferDTOList>({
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
        <>
            <div className="flex flex-col gap-3">
                {data!.length > 0 ? (
                    data!.map((offerDTO, i) => {
                        return <OfferCard offer={offerDTO} key={i} />;
                    })
                ) : (
                    <p>No received offers</p>
                )}
            </div>
        </>
    );
};

export default ReceivedOffers;
