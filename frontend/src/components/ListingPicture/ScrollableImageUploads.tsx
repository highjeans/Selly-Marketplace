import './ListingPicture.css';
import ImageUpload from '@/components/ListingPicture/ImageUpload.tsx';
import React, { useState } from 'react';
import env from '@/lib/env.ts';
//import { useAuth } from '@/hooks/useAuth.ts';
import Button from '@/components/common/Button.tsx';

function ImageGrid() {
    const [listingPictures, setListingPictures] = useState<File[]>([]);

    // Don't know if I like this but it works
    const [base64Img, setBase64Img] = useState<string | ArrayBuffer | null>(
        null
    );

    function imageAdder(e: React.FormEvent<HTMLInputElement>) {
        const file = e.currentTarget.files;
        if (file && file[0]) {
            setListingPictures([...listingPictures, file[0]]);
        }
    }

    function imageRemover(index: number) {
        setListingPictures(listingPictures.filter((_, i) => i !== index));
    }

    //const auth = useAuth();

    const createPicture = async (
        properImg: string,
        picturePosition: number
    ) => {
        const res = await fetch(env.VITE_API_URL + '/listing-pictures', {
            headers: {
                //Authorization: 'Bearer ' + auth.token,
                'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify({
                picture: properImg,
                position: picturePosition,
            }),
        });
        if (!res.ok) return; // Should probably do something?
    };

    // From answer here https://stackoverflow.com/questions/71748138/how-do-i-convert-image-file-to-base64
    function convertToBase64(picFile: File) {
        const reader = new FileReader();

        reader.readAsDataURL(picFile);

        reader.onload = () => {
            console.log('called: ', reader);
            setBase64Img(reader.result);
        };
    }

    function uploadImages() {
        for (let i = 0; i < listingPictures.length; i++) {
            convertToBase64(listingPictures[i]);
            if (base64Img != null) {
                const properImg = base64Img.toString().split(',')[1]; // from comment in https://stackoverflow.com/questions/53129002/converting-image-to-base64-string-in-typescript
                createPicture(properImg, i);
            }
        }
    }

    return (
        <div>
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
            <Button onClick={uploadImages}>Submit</Button>
        </div>
    );
}

export default ImageGrid;
