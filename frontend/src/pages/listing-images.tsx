import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';

import img1 from "../testImgs/Img1.jpeg"
import img2 from "../testImgs/img2.jpeg"
import img3 from "../testImgs/img3.jpeg"
import img4 from "../testImgs/img4.jpeg"
import img5 from "../testImgs/img5.jpeg"


const IMAGES = [img1, img2, img3, img4, img5]

function ListingImages() {
    const auth = useAuth();
    return (
        <>
            <h1>Listing Images</h1>
        </>
    );
}

export default ListingImages;
