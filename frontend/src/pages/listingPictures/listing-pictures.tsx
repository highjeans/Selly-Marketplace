import ImageSlider from '@/components/ListingPicture/ImageSlider.tsx';
import { useEffect } from 'react';
import { useState } from 'react';
import env from '@/lib/env.ts';
//import { useParams } from 'react-router';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';

function ListingPictures() {
    const [images, setImages] = useState<string[] | null>(null);
    // commented out while testing
    //const params = useParams();
    //const listingId = params.listingId;

    const getPictures = async () => {
        const res = await fetch(env.VITE_API_URL + '/listing-pictures/all', {
            method: 'GET',
        });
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

    return (
        <>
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
