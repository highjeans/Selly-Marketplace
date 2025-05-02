import { Loading } from '@/components/common/Loading';
import { useAuth } from '@/hooks/useAuth';
import { HttpError } from '@/lib/types/misc';
import { OfferCardDTO } from '@/lib/types/OfferDTO';
import { urlFromKey } from '@/lib/util';
import { useQuery } from 'react-query';
import { toMiniListing } from './OfferList';
import { useParams } from 'react-router';

export default function Offer() {
    const { id } = useParams();
    const { token } = useAuth();
    const qkey = ['offer', 'card', id!];
    const { isLoading, data, error } = useQuery<OfferCardDTO>({
        queryKey: qkey,
        queryFn: async () => {
            const res = await fetch(urlFromKey(qkey), {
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
        if (error instanceof HttpError) {
            if (error.code === 404) {
                return (
                    <p className="text-secondary-1 text-lg">
                        Offer not found or expired
                    </p>
                );
            }
            return <>Error code: {error.code}</>;
        } else {
            <>an error occurred</>;
        }
    }
    return data ? toMiniListing(data) : <></>;
}
