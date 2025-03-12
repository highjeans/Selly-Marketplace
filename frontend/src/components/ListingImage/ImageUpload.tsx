import './ListingPicture.css';
import { CirclePlus } from 'lucide-react';

type ImageUploadProps = {
    handleImage: (e: React.FormEvent<HTMLInputElement>) => void;
    imgFile: File | null;
};

function ImageUpload({ handleImage, imgFile }: ImageUploadProps) {
    return (
        <div className="rectangle items-center overflow-hidden">
            {!imgFile && (
                <>
                    <input
                        className="imgInput"
                        type="file"
                        accept="image/*"
                        onChange={handleImage}
                    />
                    <CirclePlus className="circle-plus" />
                </>
            )}
            {imgFile && (
                <>
                    <img
                        alt={''}
                        src={URL.createObjectURL(imgFile)}
                        width="250px"
                        height="175px"
                    />
                </>
            )}
        </div>
    );
}

export default ImageUpload;
