//import {useQuery} from 'react-query';
import './ListingPicture.css'
import { CirclePlus } from 'lucide-react';
import { useState } from 'react';
//import { ChangeEvent, useState } from 'react';


function ImageUpload() {
    const [imgFile, setImgFile] = useState<File | null>();
    //const [image, setImage] = useState<string | ArrayBuffer| null>();

    function handleImage(e: React.FormEvent<HTMLInputElement>) {
        const file = e.currentTarget.files;
        if (file) {
            setImgFile(file[0]);
        }
    }

    return (

        <div className="rectangle items-center">
            {!imgFile &&
                <><input
                    className="imgInput"
                    type="file"
                    accept="image/*"
                    onChange={handleImage} /><CirclePlus className="circle-plus" /></>
            }
            {imgFile &&
                <></>
            }

        </div>

    );
}

export default ImageUpload;