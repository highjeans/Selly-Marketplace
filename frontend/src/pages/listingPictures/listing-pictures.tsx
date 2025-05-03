import ImageSlider from '@/components/ListingPicture/ImageSlider.tsx';
import env from '@/lib/env.ts';
import { useParams, useNavigate } from 'react-router';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';
import { CircleArrowLeft, Package, Pencil } from 'lucide-react';
import { useQuery } from 'react-query';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/common/Button';
import { HttpError } from '@/lib/types/misc';
import { PublicListing } from '@/lib/types/Listing';
import { Loading } from '@/components/common/Loading';

function ListingPictures() {
    const params = useParams();
    const listingId = params.listingId;
    const navigate = useNavigate();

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
            <div className="relative mb-2 flex w-full flex-row">
                <button aria-label="Go Back" onClick={() => navigate(-1)}>
                    <CircleArrowLeft className="back-arrow fill-light-gray-1 hover:fill-secondary-4 hc-thinbutton cursor-pointer" />
                </button>
                <Button
                    variant="secondary"
                    onClick={() => navigate('/listings/' + listingId)}
                    className="relative top-0 right-0 ml-auto flex items-center justify-items-center gap-2 px-5 py-2"
                >
                    <span className="text-base">Listing</span>
                    <Package />
                </Button>
                {isAuthor && (
                    <Button
                        variant="secondary"
                        onClick={() =>
                            navigate(
                                '/listings/' + listingId + '/edit-pictures'
                            )
                        }
                        className="relative ml-2 flex items-center justify-items-center gap-2 px-5 py-2"
                    >
                        <span className="text-base">Edit Pictures</span>
                        <Pencil className="pencil" />
                    </Button>
                )}
            </div>
            {images && images.length !== 0 && <ImageSlider images={images} />}
            {(!images || images.length === 0) && !loadingImgs && (
                <div className="items-center">
                    <h1
                        style={{
                            textAlign: 'center',
                            color: 'black',
                            fontSize: '1.3em',
                        }}
                    >
                        No Pictures to display
                    </h1>
                    {isAuthor && (
                        <Button
                            variant="secondary"
                            onClick={() =>
                                navigate(
                                    '/listings/' +
                                        listingId +
                                        '/upload-pictures'
                                )
                            }
                            className="relative mr-auto ml-auto flex items-center justify-items-center"
                        >
                            <span className="text-base">Upload Pictures</span>
                        </Button>
                    )}
                </div>
            )}
        </>
    );
}

export default ListingPictures;
