import './ListingPicture.css';
import ImageUpload from '@/components/ListingPicture/ImageUpload.tsx';
import React, { useState } from 'react';

function ImageGrid() {
    const [listingPictures, setListingPictures] = useState<File[]>([]);

    function imageAdder(e: React.FormEvent<HTMLInputElement>) {
        const file = e.currentTarget.files;
        if (file && file[0]) {
            setListingPictures([...listingPictures, file[0]]);
        }
    }

    function imageRemover(index: number) {
        setListingPictures(listingPictures.filter((_, i) => i !== index));
    }

    return (
        <div className="scrollable-area">
            {Array.from({ length: 10 }, (_, index) => (
                <>
                    <div
                        key={'L' + index}
                        style={{
                            padding: '3%',
                            position: 'absolute',
                            top: index * 205,
                        }}
                    >
                        <ImageUpload
                            addImage={imageAdder}
                            removeImage={imageRemover}
                            imgFile={
                                index * 2 > listingPictures.length
                                    ? null
                                    : listingPictures[index * 2]
                            }
                            position={index * 2}
                        />
                    </div>
                    <div
                        key={'R' + index}
                        style={{
                            padding: '3%',
                            position: 'absolute',
                            right: '0px',
                            top: index * 205,
                        }}
                    >
                        <ImageUpload
                            addImage={imageAdder}
                            removeImage={imageRemover}
                            imgFile={
                                1 + index * 2 > listingPictures.length
                                    ? null
                                    : listingPictures[1 + index * 2]
                            }
                            position={index * 2 + 1}
                        />
                    </div>
                </>
            ))}
        </div>
    );
}

export default ImageGrid;
