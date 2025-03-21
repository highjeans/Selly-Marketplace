import ImageSlider from '@/components/ListingPicture/ImageSlider.tsx';
import env from '@/lib/env.ts';
import { Link, useParams } from 'react-router';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';
import { CircleArrowLeft, Pencil } from 'lucide-react';
import { useQuery } from 'react-query';
import { useAuth } from '@/hooks/useAuth';
import { HttpError } from '@/lib/types/misc';
import { PublicListing } from '@/lib/types/Listing';
import { Loading } from '@/components/common/Loading';

function ListingPictures() {
    const params = useParams();
    const listingId = params.listingId;

    const auth = useAuth();

    const { data: images, isLoading: loadingImgs } = useQuery<string[]>({
        queryKey: ['listing-pictures', listingId],
        queryFn: async () => {
            const res = await fetch(
                env.VITE_API_URL + '/listing-pictures/listing/' + listingId,
                {
                    method: 'GET',
                }
            );
            if (!res.ok) return [];
            const listingPictures: ListingPicture[] = await res.json();

            // sort them by position value
            listingPictures.sort((a, b) => {
                return a.position - b.position;
            });

            return listingPictures.map(
                (x) => 'data:image/jpeg;base64,' + x.picture
            );
        },
    });

    const { isLoading: loadingListing, data } = useQuery<PublicListing>({
        queryKey: ['listings', listingId],
        queryFn: async () => {
            const res = await fetch(
                env.VITE_API_URL + '/listings/' + listingId,
                {
                    headers: {
                        Authorization: 'Bearer ' + auth.token,
                    },
                }
            );

            if (!res.ok) throw new HttpError(res.statusText, res.status);
            return res.json();
        },
        retry: false,
    });

    if (loadingImgs || loadingListing) return <Loading />;

    const isAuthor = auth.isLoggedIn() && data!.authorId == auth.user?.id;

    return (
        <>
            <div className="relative mb-2 flex w-full items-center justify-between px-8">
                <Link to={'/listings/' + listingId}>
                    <CircleArrowLeft className="back-arrow fill-light-gray-1 hover:fill-secondary-4 cursor-pointer" />
                </Link>
                {isAuthor && (
                    <Link to={'/listings/' + listingId + '/edit-pictures'}>
                        <Pencil className="pencil fill-light-gray-1 hover:fill-secondary-4" />
                    </Link>
                )}
            </div>
            {images && <ImageSlider images={images} />}
            {!images && (
                <div>
                    <h1
                        style={{
                            textAlign: 'center',
                            color: 'black',
                            fontSize: '1.3em',
                        }}
                    >
                        No Pictures to display
                    </h1>
                </div>
            )}
        </>
    );
}

export default ListingPictures;
