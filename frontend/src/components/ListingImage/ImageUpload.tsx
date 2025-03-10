import './ListingPicture.css'
import { CirclePlus } from 'lucide-react';
import { CircleX } from 'lucide-react';

type ImageUploadProps = {
    addImage: (e: React.FormEvent<HTMLInputElement>) => void;
    removeImage: (index: number) => void;
    imgFile: File | null;
    position: number;
}

function ImageUpload({addImage, removeImage, imgFile, position}: ImageUploadProps) {

    return (

        <>
            {imgFile &&
                <>
                    <CircleX className="circle-x absolute" onClick={() => removeImage(position)} style={{top: "1%", right: "1px"}}/>
                </>
            }
        <div className="rectangle items-center overflow-hidden static" >

            {!imgFile &&
                <>
                    <input
                    className="imgInput"
                    type="file"
                    accept="image/*"
                    onChange={addImage} /><CirclePlus className="circle-plus" />
                </>
            }
            {imgFile &&
                <>

                    <img alt={""} src={URL.createObjectURL(imgFile)} style={{width: "250px", height: "175px", zIndex: "-1"}}/>
                </>
            }

        </div>
        </>

    );
}

export default ImageUpload;