import ImageSlider from '@/components/ListingPicture/ImageSlider.tsx';
import { useEffect } from 'react';
import { useState } from 'react';
import env from '@/lib/env.ts';

type ListingPicture = {
  id : number;
  picture: string[];
  position: number;
}

function ListingPictures() {
    const [images, setImages] = useState<string[]| null>(null);

    const getPictures = async () => {
        const res = await fetch(env.VITE_API_URL + "/api/listing-pictures/all", {
            method: 'GET',
        });
        if (!res.ok) return;
        const listingPictures: ListingPicture[] = await res.json();

        // sort them by position value
        listingPictures.sort((a,b) => {
            return a.position - b.position;
        });

        const imageBlobs = listingPictures.map(x => x.picture);
        const usableImages = imageBlobs.map(x => 'data:image/jpeg;base64,' + x)
        setImages(usableImages);
    }
    useEffect(() => {
        getPictures()
    }, []);

    return <>{images && <ImageSlider images={images} />}</>;
}

export default ListingPictures;
