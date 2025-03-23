import './ListingPicture.css';
import { CirclePlus } from 'lucide-react';
import { CircleX } from 'lucide-react';
import { Button } from '@headlessui/react';

type ImageUploadProps = {
    addImage: (e: React.FormEvent<HTMLInputElement>) => void;
    removeImage: (index: number) => void;
    imgFile: File | null;
    position: number;
    submitting: boolean;
};

function ImageUpload({
    addImage,
    removeImage,
    imgFile,
    position,
    submitting,
}: ImageUploadProps) {
    return (
        <div
            className="m-1"
            style={{ width: '100%', height: '100%', position: 'relative' }}
        >
            {imgFile && (
                <Button
                    disabled={submitting}
                    style={{ position: 'absolute', right: '-1%', top: '-8%' }}
                    onClick={() => removeImage(position)}
                    aria-label={
                        position === 0
                            ? 'Delete main picture'
                            : 'Delete picture ' + position
                    }
                >
                    <CircleX
                        className="circle-x"
                        style={{
                            top: '0%',
                            right: '0px',
                            position: 'absolute',
                        }}
                    />
                </Button>
            )}
            <div
                className="rectangle static items-center overflow-hidden"
                style={{
                    textAlign: 'center',
                    backgroundColor: '#efdebd',
                }}
            >
                {!imgFile && (
                    <>
                        <label
                            className="text-secondary-1 text-xl font-medium"
                            htmlFor={'picture ' + position}
                            style={{ position: 'absolute', top: '0%' }}
                        >
                            {position === 0
                                ? 'Upload main picture'
                                : 'Upload picture ' + position}
                        </label>
                        <input
                            disabled={submitting}
                            id={'picture ' + position}
                            className="imgInput"
                            type="file"
                            accept="image/*"
                            onChange={addImage}
                            multiple={true}
                        />
                        <CirclePlus className="circle-plus" />
                    </>
                )}
                {imgFile && (
                    <>
                        <img
                            className="h-full w-full object-contain"
                            alt={''}
                            src={URL.createObjectURL(imgFile)}
                            style={{
                                zIndex: '1',
                            }}
                        />
                    </>
                )}
            </div>
        </div>
    );
}

export default ImageUpload;
