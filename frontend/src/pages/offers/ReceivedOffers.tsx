import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import env from '@/lib/env';
import { useQuery } from 'react-query';
import { HttpError } from '@/lib/types/misc';
import MiniListing from '@/components/common/MiniListing';
import { OfferCardDTO, OfferState } from '@/lib/types/OfferDTO';
import { Loading } from '@/components/common/Loading';
import Collapsible from '@/components/common/Collapsible';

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

    const toMiniListing = (
        offerCardDTO: OfferCardDTO,
        i: number
    ): JSX.Element => {
        return <MiniListing type="offer" offer={offerCardDTO} key={i} />;
    };

    const filterMapOfferState = (
        data: OfferCardDTO[],
        state: OfferState
    ): JSX.Element[] => {
        return data!
            .filter(({ offerState }) => {
                return offerState === state;
            })
            .map(toMiniListing);
    };

    const accepted = filterMapOfferState(data!, OfferState.ACCEPTED);
    const pending = filterMapOfferState(data!, OfferState.PENDING);
    const declined = filterMapOfferState(data!, OfferState.DECLINED);

    const replaceWithText = (list: JSX.Element[], text: string) => {
        return list.length < 1
            ? [<div className="text-secondary-1">{text}</div>]
            : list;
    };

    return (
        <div className="flex flex-col gap-1">
            <Collapsible title="Pending">
                <div className="flex flex-col gap-2">
                    {replaceWithText(pending, 'No pending offers')}
                </div>
            </Collapsible>
            <Collapsible title="Accepted">
                <div className="flex flex-col gap-2">
                    {replaceWithText(accepted, 'No accepted offers')}
                </div>
            </Collapsible>
            <Collapsible title="Declined">
                <div className="flex flex-col gap-2">
                    {replaceWithText(declined, 'No declined offers')}
                </div>
            </Collapsible>
        </div>
    );
};

export default ReceivedOffers;
