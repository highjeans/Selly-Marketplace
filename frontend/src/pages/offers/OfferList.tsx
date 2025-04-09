import { useState } from 'react';
import { urlFromKey as queryURL } from '@/lib/util';
import { OfferCardDTO, OfferPage } from '@/lib/types/OfferDTO';
import { useQuery } from 'react-query';
import { HttpError } from '@/lib/types/misc';
import { Loading } from '@/components/common/Loading';
import Collapsible, { Props as Cprops } from '@/components/common/Collapsible';
import MiniListing from '@/components/common/MiniListing';
import PageSelector from '@/components/common/PageSelector';

type OfferListProps = {
    queryKey: string[];
    token: string | null;
    showCount?: boolean;
    emptyText?: string;
    cprops?: Cprops;
};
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

const replaceWithText = (list: JSX.Element[], text: string, key: number) => {
    return list.length < 1
        ? [
              // this requires a key
              <div className="text-secondary-1" key={key}>
                  {text}
              </div>,
          ]
        : list;
};

export default function OfferList({
    queryKey,
    token,
    cprops,
    showCount = false,
    emptyText = 'No offers',
    ...props
}: OfferListProps) {
    const [pageNumber, setPageNumber] = useState(0);
    // this is going to be like "offer/{received/made}/{state}/{pageNumber}"
    const qkey = [...queryKey, pageNumber.toString()];
    // run our query
    const { isLoading, data, error } = useQuery<OfferPage>({
        queryKey: qkey,
        queryFn: async () => {
            const res = await fetch(queryURL(qkey), {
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
            <>Error code: {error.code}</>
        ) : (
            <>an error occurred</>
        );
    }

    // FIXME: elemCount is incorrect or being updated incorrecly
    // a tiny bit messy but readable enough right?
    const title = `${cprops?.title || 'Offer list'}${showCount && data!.elemCount > 0 ? ` (${data!.elemCount})` : ''}`;
    return (
        <>
            <Collapsible title={title} collapsed={false} {...props}>
                <div className="flex flex-col gap-2">
                    {data!.pageCount > 1 && (
                        <PageSelector
                            page={pageNumber}
                            totalPages={data!.pageCount}
                            setPage={setPageNumber}
                        />
                    )}
                    {replaceWithText(
                        data!.offers.map(toMiniListing),
                        emptyText,
                        0
                    )}
                    {data!.pageCount > 1 && (
                        <PageSelector
                            page={pageNumber}
                            totalPages={data!.pageCount}
                            setPage={setPageNumber}
                        />
                    )}
                </div>
            </Collapsible>
        </>
    );
}
