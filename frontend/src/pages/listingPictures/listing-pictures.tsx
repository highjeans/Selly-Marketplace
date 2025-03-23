import ImageSlider from '@/components/ListingPicture/ImageSlider.tsx';
import { useEffect } from 'react';
import { useState } from 'react';
import env from '@/lib/env.ts';
import { useParams, useNavigate } from 'react-router';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';
import { CircleArrowLeft, Package, Pencil } from 'lucide-react';
import { useQuery } from 'react-query';
import { PublicListing } from '../listings/listing';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/common/Button';

class HttpError extends Error {
    code: number;
    constructor(message: string, code: number) {
        super(message);
        this.code = code;
    }
}

function ListingPictures() {
    const [images, setImages] = useState<string[] | null>(null);

    const params = useParams();
    const listingId = params.listingId;
    const navigate = useNavigate();

    const auth = useAuth();

    const getPictures = async () => {
        const res = await fetch(
            env.VITE_API_URL + '/listing-pictures/listing/' + listingId,
            {
                method: 'GET',
            }
        );
        if (!res.ok) return;
        const listingPictures: ListingPicture[] = await res.json();

        // sort them by position value
        listingPictures.sort((a, b) => {
            return a.position - b.position;
        });

        const imageBlobs = listingPictures.map((x) => x.picture);
        const usableImages = imageBlobs.map(
            (x) => 'data:image/jpeg;base64,' + x
        );
        setImages(usableImages);
    };
    useEffect(() => {
        getPictures();
    }, []);

    const { isLoading, data } = useQuery<PublicListing>({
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

    if (isLoading) return <div>Loading...</div>;

    const isAuthor = auth.isLoggedIn() && data!.authorId == auth.user?.id;

    return (
        <>
            <div className="relative mb-2 flex flex-row w-full">
                <button aria-label="Back" onClick={() => navigate(-1)}>
                    <CircleArrowLeft className="back-arrow fill-light-gray-1 hover:fill-secondary-4 cursor-pointer" />
                </button>
                <Button
                    variant="secondary"
                    onClick={() =>
                        navigate('/listings/' + listingId)
                    }
                    className="flex items-center justify-items-center gap-2 relative top-0 right-0 ml-auto px-5 py-2"
                >
                    <span className="text-base">Listing</span>
                    <Package />
                </Button>
                {isAuthor && (
                        <Button
                            variant="secondary"
                            onClick={() =>
                                navigate('/listings/' + listingId + '/edit-pictures')
                            }
                            className="flex items-center justify-items-center gap-2 relative ml-2 px-5 py-2"
                        >
                            <span className="text-base">Edit Pictures</span>
                            <Pencil className="pencil" />
                        </Button>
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
