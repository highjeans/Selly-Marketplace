import './ListingPicture.css';
import ImageUpload from '@/components/ListingImage/ImageUpload.tsx';
import React, { useState } from 'react';

function ScrollableImageUploads() {
    const [listingPictures, setListingPictures] = useState<File[]>([]);

    function imageHandler(e: React.FormEvent<HTMLInputElement>) {
        const file = e.currentTarget.files;
        if (file && file[0]) {
            setListingPictures([...listingPictures, file[0]]);
        }
    }

    return (
        <div className="scrollable-area">
            {Array.from({ length: 10 }, (_, index) => (
                <>
                    <div
                        key={'L' + index}
                        style={{
                            padding: '15px',
                            position: 'absolute',
                            top: index * 205,
                        }}
                    >
                        <ImageUpload
                            handleImage={imageHandler}
                            imgFile={
                                index * 2 > listingPictures.length
                                    ? null
                                    : listingPictures[index * 2]
                            }
                        />
                    </div>
                    <div
                        key={'R' + index}
                        style={{
                            padding: '15px',
                            position: 'absolute',
                            right: '0px',
                            top: index * 205,
                        }}
                    >
                        <ImageUpload
                            handleImage={imageHandler}
                            imgFile={
                                1 + index * 2 > listingPictures.length
                                    ? null
                                    : listingPictures[1 + index * 2]
                            }
                        />
                    </div>
                </>
            ))}
        </div>
    );
}

export default ScrollableImageUploads;
