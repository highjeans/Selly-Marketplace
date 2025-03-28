import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import env from '@/lib/env';
import { useQuery } from 'react-query';
import { HttpError } from '@/lib/types/misc';
import MiniListing from '@/components/common/MiniListing';
import { OfferCardDTO, OfferState } from '@/lib/types/OfferDTO';
import { Loading } from '@/components/common/Loading';
import Collapsible from '@/components/common/Collapsible';

const QueryOffers: React.FC<{
    title: string | React.ReactNode;
    queryKey: string[];
}> = ({ queryKey, title }) => {
    const queryUrl = queryKey
        .flatMap((v) => {
            return '/' + v;
        })
        .join('');

    const { token } = useAuth();
    const { isLoading, data, error } = useQuery<OfferCardDTO[]>({
        queryKey: queryKey,
        queryFn: async () => {
            const res = await fetch(env.VITE_API_URL + queryUrl, {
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

    const toMiniListing = (offerCardDTO: OfferCardDTO): JSX.Element => {
        return (
            <MiniListing
                type="offer"
                offer={offerCardDTO}
                // this should *always* be unique unless the backend is sending incorrect data
                key={offerCardDTO.offerId}
            />
        );
    };

    const filterMapOfferState = (
        data: OfferCardDTO[],
        state: OfferState
    ): JSX.Element[] => {
        return data!
            .filter(({ offerState }) => offerState === state)
            .map(toMiniListing);
    };

    const accepted = filterMapOfferState(data!, OfferState.ACCEPTED);
    const pending = filterMapOfferState(data!, OfferState.PENDING);
    const declined = filterMapOfferState(data!, OfferState.DECLINED);

    const replaceWithText = (
        list: JSX.Element[],
        text: string,
        key: number
    ) => {
        return list.length < 1
            ? [
                  // this requires a key
                  <div className="text-secondary-1" key={key}>
                      {text}
                  </div>,
              ]
            : list;
    };

    return (
        <div>
            {typeof title === 'string' ? (
                <p className="text-secondary-1 text-3xl font-black">{title}</p>
            ) : (
                title
            )}
            <div className="flex flex-col gap-1">
                <Collapsible title="Pending">
                    <div className="flex flex-col gap-2">
                        {replaceWithText(pending, 'No pending offers', 0)}
                    </div>
                </Collapsible>
                <Collapsible title="Accepted" collapsed={accepted.length > 0}>
                    <div className="flex flex-col gap-2">
                        {replaceWithText(accepted, 'No accepted offers', 1)}
                    </div>
                </Collapsible>
                <Collapsible title="Declined" collapsed={declined.length > 0}>
                    <div className="flex flex-col gap-2">
                        {replaceWithText(declined, 'No declined offers', 2)}
                    </div>
                </Collapsible>
            </div>
        </div>
    );
};

export default QueryOffers;
