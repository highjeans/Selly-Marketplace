import './ListingPicture.css';
import { CirclePlus } from 'lucide-react';
import { CircleX } from 'lucide-react';
import { Button } from '@headlessui/react';
import { twMerge } from 'tailwind-merge';
import { useTheme } from '@/hooks/useTheme';

type ImageUploadProps = {
    addImage: (e: React.FormEvent<HTMLInputElement>) => void;
    removeImage: (index: number) => void;
    imgFile: File | null;
    position: number;
    submitting: boolean;
    forEdit: boolean;
};

function ImageUpload({
    addImage,
    removeImage,
    imgFile,
    position,
    submitting,
    forEdit,
}: ImageUploadProps) {
    const { mode: theme } = useTheme();
    return (
        <div
            className={`relative ${forEdit ? 'mt-1' : 'm-1'} h-full w-full`}
            style={{ padding: forEdit ? '0.5rem' : '0', maxWidth: '15rem' }}
        >
            {imgFile && (
                <Button
                    disabled={submitting}
                    style={{
                        position: 'absolute',
                        right: '-1%',
                        top: '-8%',
                        height: '35px',
                        width: '35px',
                    }} // could do with changing this (35px because it matches with the cricle-x below)
                    onClick={() => removeImage(position)}
                    aria-label={
                        position === 0
                            ? 'Delete main picture'
                            : 'Delete picture ' + position
                    }
                >
                    <CircleX
                        className="circle-x"
                        aria-label="Red cross"
                        style={{
                            top: '0%',
                            right: '0px',
                            position: 'absolute',
                        }}
                    />
                </Button>
            )}
            <div
                className={twMerge(
                    'rectangle static items-center',
                    theme === 'high-contrast' ? '!outline-light-gray-1' : ''
                )}
                style={{
                    textAlign: 'center',
                    backgroundColor: imgFile ? 'var(--color-primary-5)' : '',
                }}
            >
                {!imgFile && (
                    <>
                        <label
                            className="text-secondary-1 text-xl font-medium"
                            htmlFor={'picture ' + position}
                            style={{
                                position: 'absolute',
                                top: '0%',
                                zIndex: 1,
                                pointerEvents: 'none',
                            }}
                        >
                            {position === 0
                                ? 'Upload main picture'
                                : forEdit
                                  ? 'Upload picture'
                                  : 'Upload picture ' + position}
                        </label>
                        <input
                            disabled={submitting}
                            id={'picture ' + position}
                            className={twMerge(
                                theme === 'high-contrast'
                                    ? 'hover:!border-yellow-1 !opacity-100'
                                    : '',
                                'imgInput'
                            )}
                            type="file"
                            accept="image/*"
                            onChange={addImage}
                            multiple={true}
                            style={{
                                backgroundColor: 'var(--color-primary-5)',
                                outlineOffset: '5px',
                            }}
                        />
                        <CirclePlus
                            className="circle-plus"
                            aria-label="Black plus in a circle"
                            style={{ zIndex: 1, pointerEvents: 'none' }}
                        />
                    </>
                )}
                {imgFile && (
                    <>
                        <img
                            className="h-full w-full object-contain"
                            alt={'picture ' + position}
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
