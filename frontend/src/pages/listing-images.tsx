import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';

import img1 from "../testImgs/Img1.jpeg"
import img2 from "../testImgs/img2.jpeg"
import img3 from "../testImgs/img3.jpeg"
import img4 from "../testImgs/img4.jpeg"
import img5 from "../testImgs/img5.jpeg"
import ImageSlider from '@/components/ImageSlider';


const IMAGES = [img1, img2, img3, img4, img5]

function ListingImages() {
    const auth = useAuth();
    return (
        <>
            <ImageSlider images={IMAGES}/>
        </>
    );
}

export default ListingImages;
