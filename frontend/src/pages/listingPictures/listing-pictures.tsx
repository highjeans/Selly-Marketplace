import ImageSlider from '@/components/ListingPicture/ImageSlider.tsx';
import { useEffect } from 'react';
import { useState } from 'react';
import env from '@/lib/env.ts';
import { Link, useParams, useNavigate } from 'react-router';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';
import { CircleArrowLeft, Pencil } from 'lucide-react';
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
            <div className="relative mb-2 flex w-full items-center justify-between">
                <Link to={'/listings/' + listingId}>
                    <CircleArrowLeft className="back-arrow fill-light-gray-1 hover:fill-secondary-4 cursor-pointer" />
                </Link>
                {isAuthor && (
                    <Link to={'/listings/' + listingId + '/edit-pictures'}>
                        <Button
                            variant="secondary"
                            onClick={() =>
                                navigate(
                                    '/listings/' + listingId + '/edit'
                                )
                            }
                            className="justify-items-center items-center flex gap-2"
                        >
                            <span className="text-xl">Edit Pictures</span>
                            <Pencil className="pencil" />
                        </Button>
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
