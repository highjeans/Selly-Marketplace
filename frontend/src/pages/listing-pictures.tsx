// import env from '@/lib/env';

import ImageSlider from '@/components/ListingImage/ImageSlider';
//import { useEffect } from 'react';
//import { useState } from 'react';

//type ListingPicture = {
//id : number;
//picture: string[];
//position: number;
//}

function ListingPictures() {
    /*
    const [images, setImages] = useState<string[]| null>(null);

    const getPictures = async () => {
        const res = await fetch("http://localhost:8080" + "/api/listing-pictures/all", { // TODO Replace http://localhost:8080 with env.VITE_API_URL idk why it doesnt work rn
            method: 'GET',
        });
        if (!res.ok) return; // TODO: handle error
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
    }, []);*/

    const images = [
        'https://picsum.photos/200/301',
        'https://picsum.photos/200/302',
        'https://picsum.photos/200/303',
        'https://picsum.photos/200/304',
        'https://picsum.photos/200/305',
        'https://picsum.photos/200/306',
        'https://picsum.photos/200/307',
        'https://picsum.photos/200/308',
        'https://picsum.photos/200/309',
        'https://picsum.photos/200/310',
        'https://picsum.photos/200/311',
        'https://picsum.photos/200/312',
        'https://picsum.photos/200/313',
        'https://picsum.photos/200/314',
        'https://picsum.photos/200/315',
        'https://picsum.photos/200/316',
    ];

    return <>{images && <ImageSlider images={images} />}</>;
}

export default ListingPictures;
